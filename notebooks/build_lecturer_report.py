from __future__ import annotations
import io, json, math, zipfile
from pathlib import Path
import sys
from xml.etree import ElementTree as ET

import numpy as np
import pandas as pd
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path: sys.path.insert(0, str(ROOT))
from backend.app.main import COSMETICS, PRODUCTS, overview, statistics, review_files
from backend.app.services.reviews import summarize_review_files

OUT = ROOT / 'Glow_Grow_Statistical_Analysis_Report.docx'
o = overview(); s = statistics()
gc = pd.read_csv(COSMETICS, low_memory=False)
prod = pd.read_csv(PRODUCTS, low_memory=False)
skin = prod.loc[prod.primary_category.fillna('').astype(str).str.casefold().eq('skincare')].copy()
skin['rating'] = pd.to_numeric(skin.rating, errors='coerce')
skin['price_usd'] = pd.to_numeric(skin.price_usd, errors='coerce')
rv_paths = tuple(str(p) for p in review_files())
rv = summarize_review_files(rv_paths, str(PRODUCTS)) if rv_paths else {'available': False}

def f(x, d=3):
    if x is None: return 'not available'
    try:
        if not np.isfinite(float(x)): return 'not available'
        return f'{float(x):,.{d}f}'
    except Exception: return str(x)
def pct(x, d=1): return f'{float(x)*100:.{d}f}%'
def ptxt(x): return '< .001' if x is not None and float(x) < .001 else f(x, 4)
def ci(v): return f'[{f(v[0])}, {f(v[1])}]' if v else 'not available'

# Build publication-sized figures from the same local analysis records.
figs=[]
def figbytes(fig):
    bio=io.BytesIO(); fig.savefig(bio, format='png', dpi=170, bbox_inches='tight'); plt.close(fig); bio.seek(0); figs.append(bio.getvalue()); return len(figs)
plt.rcParams.update({'font.family':'DejaVu Sans','font.size':9})
top=o['ingredients']['skincare_top'][:8]
fig,ax=plt.subplots(figsize=(7.0,3.0)); ax.barh([x['name'] for x in top[::-1]],[x['count'] for x in top[::-1]],color='#60745e'); ax.set_xlabel('Global Cosmetics skin-care records containing token'); ax.set_title('Most frequent parsed ingredient tokens'); fig.tight_layout(); ingredient_img=figbytes(fig)
fig,ax=plt.subplots(figsize=(7.0,3.2)); names=[g['category'] for g in s['anova']['rating_by_category']['groups']]; vals=[skin.loc[skin.secondary_category.eq(name),'rating'].dropna().values for name in names]; ax.boxplot(vals,tick_labels=names,showfliers=False); ax.tick_params(axis='x',rotation=35); ax.set_ylabel('Product catalogue rating (1–5)'); ax.set_title('Ratings across the six largest skincare subcategories'); fig.tight_layout(); rating_img=figbytes(fig)
fig,ax=plt.subplots(figsize=(7.0,3.0)); x=skin['price_usd']; y=skin['rating']; m=x.notna()&y.notna(); hb=ax.hexbin(x[m],y[m],gridsize=35,bins='log',mincnt=1,cmap='Greens'); ax.set_xscale('symlog',linthresh=10); ax.set_xlabel('Listed price (USD, symlog scale)'); ax.set_ylabel('Product catalogue rating'); ax.set_title('Skincare price and catalogue rating'); fig.colorbar(hb,ax=ax,label='log product count'); fig.tight_layout(); price_img=figbytes(fig)
monthly=pd.DataFrame(rv.get('monthly',[]))
review_img=None
if len(monthly):
    recent=monthly.tail(30); fig,ax=plt.subplots(figsize=(7.0,3.0)); ax.plot(recent['month'],recent['reviews'],color='#60745e',marker='o',markersize=2); ax.tick_params(axis='x',rotation=55); ax.set_ylabel('Review submissions'); ax.set_title('Monthly review submissions (latest available months)'); fig.tight_layout(); review_img=figbytes(fig)

# Minimal WordprocessingML document builder (no external authoring package required).
W='http://schemas.openxmlformats.org/wordprocessingml/2006/main'; R='http://schemas.openxmlformats.org/officeDocument/2006/relationships'; WP='http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing'; A='http://schemas.openxmlformats.org/drawingml/2006/main'; PIC='http://schemas.openxmlformats.org/drawingml/2006/picture'; REL='http://schemas.openxmlformats.org/package/2006/relationships'; CT='http://schemas.openxmlformats.org/package/2006/content-types'
for prefix,uri in [('w',W),('r',R),('wp',WP),('a',A),('pic',PIC),('rel',REL),('ct',CT)]: ET.register_namespace(prefix,uri)
def q(ns,tag): return '{'+ns+'}'+tag
doc=ET.Element(q(W,'document')); body=ET.SubElement(doc,q(W,'body'))
image_rels=[]
def para(text='',style=None,bold=False,italic=False,align=None,after=120):
    e=ET.SubElement(body,q(W,'p')); pp=ET.SubElement(e,q(W,'pPr'))
    if style: ET.SubElement(pp,q(W,'pStyle'),{q(W,'val'):style})
    sp=ET.SubElement(pp,q(W,'spacing'),{q(W,'after'):str(after),'line':'300'})
    if align: ET.SubElement(pp,q(W,'jc'),{q(W,'val'):align})
    if text:
        run=ET.SubElement(e,q(W,'r')); rp=ET.SubElement(run,q(W,'rPr'))
        if bold: ET.SubElement(rp,q(W,'b'))
        if italic: ET.SubElement(rp,q(W,'i'))
        ET.SubElement(run,q(W,'t'),{'{http://www.w3.org/XML/1998/namespace}space':'preserve'}).text=str(text)
    return e
def heading(text,level=1): return para(text,'Heading'+str(level))
def bullet(text): return para(text,'ListBullet')
def page():
    e=ET.SubElement(body,q(W,'p')); r=ET.SubElement(e,q(W,'r')); ET.SubElement(r,q(W,'br'),{q(W,'type'):'page'})
def table(headers, rows, widths=None):
    t=ET.SubElement(body,q(W,'tbl')); pr=ET.SubElement(t,q(W,'tblPr')); ET.SubElement(pr,q(W,'tblW'),{q(W,'w'):'0',q(W,'type'):'auto'}); borders=ET.SubElement(pr,q(W,'tblBorders'))
    for edge in ['top','left','bottom','right','insideH','insideV']: ET.SubElement(borders,q(W,edge),{q(W,'val'):'single',q(W,'sz'):'4',q(W,'color'):'D8D2C6'})
    grid=ET.SubElement(t,q(W,'tblGrid'))
    for _ in headers: ET.SubElement(grid,q(W,'gridCol'),{q(W,'w'):'2200'})
    for ri,row in enumerate([headers]+rows):
        tr=ET.SubElement(t,q(W,'tr'))
        for value in row:
            tc=ET.SubElement(tr,q(W,'tc')); tcp=ET.SubElement(tc,q(W,'tcPr'))
            if ri==0: ET.SubElement(tcp,q(W,'shd'),{q(W,'fill'):'35483A'})
            pp=ET.SubElement(tc,q(W,'p')); pppr=ET.SubElement(pp,q(W,'pPr')); ET.SubElement(pppr,q(W,'spacing'),{q(W,'after'):'40','line':'230'})
            run=ET.SubElement(pp,q(W,'r')); rp=ET.SubElement(run,q(W,'rPr'))
            if ri==0: ET.SubElement(rp,q(W,'b')); ET.SubElement(rp,q(W,'color'),{q(W,'val'):'FFFFFF'})
            ET.SubElement(run,q(W,'t'),{'{http://www.w3.org/XML/1998/namespace}space':'preserve'}).text=str(value)
    para('',after=40)
def image(index, width=6.55):
    rid='rIdImage'+str(index); cx=int(width*914400); cy=int(cx*0.47)
    p=ET.SubElement(body,q(W,'p')); r=ET.SubElement(p,q(W,'r')); drawing=ET.SubElement(r,q(W,'drawing')); inline=ET.SubElement(drawing,q(WP,'inline'),{'distT':'0','distB':'0','distL':'0','distR':'0'}); ET.SubElement(inline,q(WP,'extent'),{'cx':str(cx),'cy':str(cy)}); ET.SubElement(inline,q(WP,'docPr'),{'id':str(index),'name':f'Figure {index}'}); graphic=ET.SubElement(inline,q(A,'graphic')); gd=ET.SubElement(graphic,q(A,'graphicData'),{'uri':PIC}); pic=ET.SubElement(gd,q(PIC,'pic')); nv=ET.SubElement(pic,q(PIC,'nvPicPr')); ET.SubElement(nv,q(PIC,'cNvPr'),{'id':str(index),'name':f'Figure {index}.png'}); ET.SubElement(nv,q(PIC,'cNvPicPr')); bl=ET.SubElement(pic,q(PIC,'blipFill')); ET.SubElement(bl,q(A,'blip'),{q(R,'embed'):rid}); stretch=ET.SubElement(bl,q(A,'stretch')); ET.SubElement(stretch,q(A,'fillRect')); sp=ET.SubElement(pic,q(PIC,'spPr')); xf=ET.SubElement(sp,q(A,'xfrm')); ET.SubElement(xf,q(A,'off'),{'x':'0','y':'0'}); ET.SubElement(xf,q(A,'ext'),{'cx':str(cx),'cy':str(cy)}); geom=ET.SubElement(sp,q(A,'prstGeom'),{'prst':'rect'}); ET.SubElement(geom,q(A,'avLst')); image_rels.append((rid,index))

# Cover
para('GLOW & GROW', 'Subtitle', align='center', after=260)
para('Discovering Skincare Trends with Data', 'Title', align='center', after=220)
para('Statistical Data Analysis Course Report', 'Subtitle', align='center', after=500)
para('Project report for lecturer review', align='center', after=300)
para('Domain: Skincare and cosmetics', align='center')
para('Datasets: Global Cosmetics & Personal Care; Sephora Products and Skincare Reviews', align='center')
para('Prepared by: ______________________________________________', align='center', after=160)
para('Team member names and contribution percentages: see Appendix A.', align='center')
para('Date: 22 December 2026', align='center', after=600)
para('This report describes patterns in public product records. It is not medical advice and does not claim that price or ingredients cause customer ratings.',italic=True,align='center')

page(); heading('Abstract',1)
para('Glow & Grow examines three questions: which ingredients are most common in skin-care records, whether product catalogue ratings differ across Sephora skincare subcategories, and whether listed price is associated with catalogue rating. The project combines Global Cosmetics data sourced from Open Beauty Facts with Sephora product and review files published on Kaggle. The local Global Cosmetics CSV contains 3,913 rows and 56 columns, while the project proposal states 4,498 rows; this source-version difference is reported rather than attributed to cleaning. The Sephora product catalogue contains 8,494 rows and 27 columns. The five review files contain 1,094,411 review rows.')
para('Among 319 Global Cosmetics skin-care records with parseable ingredient text, Glycerin is the most frequent parsed token (194 records, 60.8%). Among six leading Sephora skincare subcategories, Welch ANOVA finds evidence that at least some product-level catalogue rating means differ, F(5, 613.4) = 8.577, p < .001; category grouping accounts for about 2.6% of rating variation. The top-two comparison, Moisturizers versus Treatments, is not statistically distinguishable by Welch’s test (difference −0.029 stars, 95% CI [−0.079, 0.022], p = .266). For price, Pearson r is −0.005 (p = .808), while Spearman rho is 0.130 (p < .001), a weak positive rank association. These are catalogue associations, not causal effects.')
para('The notebook documents cleaning, EDA, assumptions, test statistics, intervals, effect sizes, and review time-series work. The application presents short research answers; the notebook and this report carry the detailed course analysis.')
heading('Keywords',2); para('Skincare; ingredients; product catalogue; rating; price; ANOVA; correlation; time series.')

page(); heading('1. Introduction and project objective',1)
heading('1.1 Problem',2)
para('Online beauty catalogues contain many product listings, ingredients, categories, prices, and ratings. A shopper or lecturer can see isolated numbers but may not know whether a pattern is common, how large a category difference is, or whether a higher price is meaningfully connected to rating. Ingredient lists can also be incomplete, and a product rating is not the same as every customer review score.')
heading('1.2 Aim and solution',2)
para('The aim is to use real public product data and the course statistical workflow to describe skincare patterns and answer three focused questions. The Glow & Grow application brings source summaries, ingredient frequencies, category and price charts, and concise statistical results together. The report and notebook provide the reproducible detail needed to judge how each result was produced.')
heading('1.3 Research questions',2)
bullet('RQ1: Which ingredients are most common in Global Cosmetics skin-care product records with ingredient text?')
bullet('RQ2: Do Sephora product-level catalogue ratings differ between skincare subcategories?')
bullet('RQ3: Is listed price associated with Sephora skincare product-level catalogue rating?')
heading('1.4 Scope',2)
para('RQ1 uses the Global Cosmetics category_group value “Skin care.” RQ2 and RQ3 use Sephora records whose primary_category is “Skincare.” The subcategory comparison uses secondary_category. Sephora rating is an aggregated product catalogue value, not an individual review response. No result is interpreted as a treatment recommendation, product-efficacy claim, or causal effect.')

page(); heading('2. Data sources and study design',1)
para('The study is observational and cross-sectional for the product questions. The product tables are not merged: Global Cosmetics and Sephora use different product identifiers and describe separate catalogues. Review files are processed separately at review level.')
table(['Dataset','Verified local dimensions','Unit and role'],[
['Global Cosmetics & Personal Care','3,913 × 56','Product record; ingredient text, broad category, ingredient_count and recorded flags.'],
['Sephora product_info.csv','8,494 × 27','Product catalogue record; price, catalogue rating and category fields.'],
['Five Sephora review chunks','1,094,411 rows × 19 source fields','Individual review submission; repeated product IDs and submission dates.']])
para('The Global Cosmetics dataset card describes Open Beauty Facts provenance and lists a CSV with 4,498 rows, while the local project file has 3,913 rows. The local source has no repeated barcode key or exact duplicate row, so the difference cannot be explained by duplicate removal in this project. The exact source version or prior filtering used to prepare the local file should be confirmed with the lecturer. Sephora product IDs are distinct in the local catalogue.')
para('The Sephora catalogue has 2,420 rows in the Skincare primary category. The review table is not treated as a sample of 1.09 million independent products: reviews repeat products. Review text and author IDs are not sent to the browser and are not needed for the three primary product questions.')

page(); heading('3. Data cleaning, quality, and EDA (Lectures 1–2)',1)
heading('3.1 Cleaning decisions',2)
bullet('Read the supplied CSVs without changing the raw files; preserve a separate analysis copy.')
bullet('Convert rating, price, ingredient_count, and Eco-Score numeric fields explicitly. Invalid numeric strings become missing.')
bullet('Treat rating values outside 1–5 and negative prices as invalid for those analyses. No values are imputed.')
bullet('Use complete records only for variables required by each calculation. Report the resulting n for every analysis.')
bullet('Parse ingredient text by comma/semicolon tokens, trim formatting, remove parenthetical text, and count a token once per eligible product record. Do not merge spelling or synonym variants.')
bullet('Report duplicate and missing values; do not automatically drop repeated IDs or statistical outliers without a justified rule.')
table(['Quality check','Global Cosmetics','Sephora product catalogue'],[
['Exact duplicate rows','0','0'],['Repeated key rows','0 barcode repeats','0 product_id repeats'],['Missing ingredient text / ingredients','1,487 (38.0%)','945 (11.1%)'],['Missing rating','Not applicable','278 (3.3%)'],['Missing price','Not applicable','0'],['Missing product name','449 (11.5%)','Not treated as a required field']])
heading('3.2 EDA findings',2)
para('The product ratings are bounded from 1 to 5 and cluster near the high end. Prices are right-skewed, so the scatter plot uses a symmetric logarithmic price axis. Category box plots show differences in centres and spreads before tests. An IQR rule flags unusually high prices but does not remove them: they may be genuine premium listings. The correlation heat map is exploratory and is not used to claim cause.')
para('Of 505 Global Cosmetics records labelled Skin care, 319 have ingredient text accepted by the parser. Missing and truncated lists mean observed frequency is frequency in available text, not a complete market ingredient census.')
image(ingredient_img); para('Figure 1. Most frequent parsed ingredient tokens in eligible Global Cosmetics skin-care records.',italic=True)

page(); heading('4. Descriptive statistics and probability (Lectures 1 and 3)',1)
rating=skin.rating.dropna(); price_series=skin.price_usd.dropna(); ing=pd.to_numeric(gc.ingredient_count,errors='coerce').dropna(); ing_skin=pd.to_numeric(gc.loc[gc.category_group.fillna('').str.casefold().eq('skin care'),'ingredient_count'],errors='coerce').dropna()
def summ(label,x): return [label,len(x),f(x.mean()),f(x.median()),f(x.std()),f(x.quantile(.25)),f(x.quantile(.75))]
table(['Variable / product unit','n','Mean','Median','SD','Q1','Q3'],[summ('Skincare catalogue rating (stars)',rating),summ('Skincare listed price (USD)',price_series),summ('Global Cosmetics ingredient_count',ing),summ('Skin-care ingredient_count',ing_skin)])
para('The rating and price summaries use different effective samples if values are missing. Medians and quartiles accompany means because price is skewed and ratings are bounded. Category counts and percentages appear in the notebook; the six subcategories used for category tests are selected by record frequency before testing.')
pr=s['probability']['rating']; clt=s['clt']
para(f"Probability question: what proportion of skincare catalogue products have rating at least 4? Observed estimate = {pr['p_rating_at_least_4_count']:,}/{pr['n']:,} = {pct(pr['p_rating_at_least_4'])}; Wilson 95% interval {ci(pr['wilson_ci95'])}. The Wilson interval is used for a proportion because it behaves better than a simple normal interval near probability boundaries.")
para(f"Distribution checks use Q–Q plots and Shapiro–Wilk on a fixed systematic sample. Rating sample W = 0.912, p < .001; log-price sample W = 0.991, p < .001. These large-sample tests detect departures from normality, and the bounded rating scale is not expected to be exactly normal. A bootstrap of 2,000 size-{clt['sample_size']} rating samples has mean-of-means SD {f(clt['bootstrap_sd'])}; its percentile 95% interval is {ci(clt['ci95'])}. This illustrates resampling from this catalogue, not certainty about all consumers.")

page(); heading('5. Two-group hypothesis tests (Lecture 4)',1)
two=s['hypothesis_test']['result']; topnames=s['hypothesis_test']['question'].split(': ',1)[-1]
para(f"Question: do the two largest rated skincare subcategories ({topnames}) have the same mean product catalogue rating? Significance level α = 0.05. Each product record contributes one catalogue rating.")
heading('5.1 Welch two-sample t-test (primary two-group test)',2)
para('H₀: the two subcategory mean catalogue ratings are equal. H₁: the means differ. Welch’s test is chosen because it does not require equal group variances. It still needs independent records and a sufficiently well-behaved sampling distribution of group means. Product IDs are distinct, although related catalogue items can limit independence.')
table(['Result','Value'],[['Group means (A, B)',f"{f(two['mean_a'])}, {f(two['mean_b'])} stars"],['Sample sizes (A, B)',f"{two['n_a']:,}, {two['n_b']:,}"],['Mean difference A − B',f"{f(two['difference_a_minus_b'])} stars"],['Welch statistic and df',f"t({f(two['df'],1)}) = {f(two['t'])}"],['p-value',ptxt(two['p'])],['95% CI for mean difference',ci(two['ci95'])],['Cohen’s d',f(two['cohen_d'])]])
para('Conclusion: p is above .05 and the confidence interval includes zero. The data do not provide enough evidence that these two category means differ. Cohen’s d is close to zero, so the estimated gap is also small.')
heading('5.2 Mann–Whitney U sensitivity test',2)
para('H₀: the two rating distributions have the same ordering/distribution. H₁: they differ. This rank-based test is a useful sensitivity analysis for bounded and non-normal ratings. It is not automatically a test of median difference unless group distribution shapes are similar. A bootstrap interval is calculated for the rank-biserial effect.')
para('Observed U = 114,068, p = .0933; rank-biserial effect = −0.062, bootstrap 95% interval [−0.137, 0.008]. At α = .05, there is insufficient evidence of a distribution difference for this top-two pair. Both tests agree here, while answering related but not identical null hypotheses.')

page(); heading('6. One-way ANOVA across skincare subcategories (Lecture 5)',1)
a=s['anova']['rating_by_category']
para('The research question concerns more than two skincare subcategories. A one-way comparison uses the six largest secondary categories and rated product records (n = 1,863). H₀: all six population mean catalogue ratings are equal. H₁: at least one mean differs. The records are independent by product_id in the supplied table; normal residuals and equal variance are classical assumptions.')
table(['Diagnostic or test','Result'],[['Levene equal-variance check',f"p {ptxt(a['levene_p'])} — unequal variances indicated"],['Residual Shapiro–Wilk check',f"n={a['residual_shapiro_n']:,}, p {ptxt(a['residual_shapiro_p'])} — non-normality indicated"],['Welch ANOVA (emphasized)',f"F({a['welch_df_between']}, {f(a['welch_df_within'],1)}) = {f(a['welch_f'])}, p {ptxt(a['welch_p'])}"],['Classical ANOVA (reference)',f"F({a['df_between']}, {a['df_within']}) = {f(a['f'])}, p {ptxt(a['p'])}"],['Kruskal–Wallis sensitivity',f"H = {f(a['kruskal_h'])}, p {ptxt(a['kruskal_p'])}"],['Eta-squared',f"η² = {f(a['eta_squared'])} (about {f(a['eta_squared']*100,1)}% of rating variation)"]])
para('Because Levene indicates unequal variances, Welch ANOVA is emphasized over the equal-variance classical result. The rank-based Kruskal–Wallis test gives a consistent overall conclusion. The significant overall result means that at least one subcategory mean/rating distribution differs; it does not imply that all pairs differ. The eta-squared value shows the category-associated share is modest even though the p-value is small.')
table(['Skincare subcategory','n rated','Mean rating','SD'],[[g['category'],f"{g['n']:,}",f(g['mean']),f(g['sd'])] for g in a['groups']])
sig=[x for x in a['pairwise_welch_holm'] if x['reject']]
table(['Pairwise difference (A − B)','Mean gap','95% CI','Holm p'],[[f"{x['group_a']} − {x['group_b']}",f(x['mean_difference']),ci(x['ci95']),ptxt(x['p_adjusted'])] for x in sig])
para('Pairwise results use Welch comparisons with Holm-adjusted p-values to reduce false positives across multiple pairs. The reported pairwise confidence intervals are the individual Welch intervals, not simultaneous family-wise intervals. Tukey HSD is not used because the equal-variance assumption is strongly contradicted.')
image(rating_img); para('Figure 2. Product-level catalogue rating distributions by leading skincare subcategory; outlier points hidden for legibility, not removed from analysis.',italic=True)

page(); heading('7. Chi-square association (Lecture 6)',1)
chi=s['categorical']['rating_band_by_category']
para('The rating band and skincare subcategory are categorical. To keep expected counts adequate, the rating bands are defined as 1–4 stars and 5 stars before looking at the test result. H₀: band and subcategory are independent. H₁: they are associated. Each product record is counted once.')
table(['Skincare subcategory','1–4 stars','5 stars'],[[r['category'],r['1–4 stars'],r['5 stars']] for r in chi['table']])
para(f"Pearson chi-square χ²({chi['df']}) = {f(chi['chi2'])}, p {ptxt(chi['p'])}, n = {chi['n']:,}. The minimum expected cell count is {f(chi['minimum_expected'])}; all expected counts are at least five, so the usual approximation is supported. Cramér’s V = {f(chi['cramers_v'])}, a modest association. The test shows that the shares in the two rating bands vary by subcategory; it does not measure a causal category effect.")
para('A separate supporting test is reported in the notebook for the recorded Global Cosmetics vegan flag by product category. That field is a dataset label, not an independent verification that a product meets a vegan standard.')

page(); heading('8. Price and rating association (Lecture 7)',1)
price=s['price_rating']; reg=price['regression']
para(f"The analysis uses {price['n']:,} complete Sephora skincare price-rating pairs. Pearson correlation targets linear association; Spearman correlation targets monotonic rank association and is less sensitive to skewed price. H₀ for each correlation is no population association; α = .05.")
table(['Measure','Estimate and uncertainty','Interpretation'],[['Pearson r',f"{f(price['pearson_r'])}; 95% Fisher CI {ci(price['pearson_ci95_fisher'])}; p {ptxt(price['pearson_p'])}",'No evidence of a linear association; estimate is near zero.'],['Spearman rho',f"{f(price['spearman_rho'])}; p {ptxt(price['spearman_p'])}",'Positive but weak rank association.'],['HC3 OLS slope',f"{f(reg['slope_per_log_usd'])}; 95% CI {ci(reg['slope_ci95'])}; p {ptxt(reg['p'])}",'Rating points per one-unit increase in log(1 + USD price).'],['Model R²',f(reg['r_squared']),'About 0.8% of rating variation is accounted for by this one-predictor linear model.'],['Breusch–Pagan diagnostic',f"p {ptxt(reg['breusch_pagan_p'])}",'No strong evidence of unequal residual variance at .05; HC3 robust SE retained.']])
para('The Pearson interval contains zero. Spearman and the robust log-price slope are positive but small, so a large sample can produce a low p-value without making price a useful predictor. Product category, brand, product age, customer mix, and other omitted factors may affect both price and rating. This observational analysis cannot show price causes higher ratings.')
image(price_img); para('Figure 3. Skincare listed price versus catalogue rating. The point density is shown on a logarithmic color scale; price uses a symmetric-log horizontal axis.',italic=True)

page(); heading('9. Review submission time series (Lecture 8)',1)
if rv.get('available'):
    tr=rv.get('monthly_trend') or {}; fc=rv.get('forecast') or {}; de=rv.get('seasonal_decomposition') or {}
    para(f"The five local review chunks contain {rv['review_rows_read']:,} review rows. {rv['date']['valid_n']:,} submission dates are valid and {rv['date']['invalid_n']:,} are invalid. Review rows repeat products and are analyzed as review-level events. Monthly counts are reindexed to include months with zero submissions.")
    para(f"A linear count trend with Newey–West/HAC standard errors estimates {f(tr.get('slope_reviews_per_month'))} reviews per month (95% interval {ci(tr.get('ci95'))}, p {ptxt(tr.get('p'))}) across {tr.get('months')} calendar months. HAC adjusts the uncertainty estimate for short-range serial dependence; the trend still summarizes this dataset's review activity only.")
    if de.get('available'): para(f"Additive 12-month decomposition is available for {de['observed_months']} consecutive months. Seasonal components describe recurring submission-count patterns in the observed period, not product use or future consumer demand.")
    else: para(f"Seasonal decomposition is unavailable: {de.get('reason')}")
    if fc.get('available'): para(f"A three-month moving-average baseline was evaluated on a chronological six-month holdout ({fc['holdout_start']} to {fc['holdout_end']}). Mean absolute error was {f(fc['mae_reviews'],0)} reviews. The next-month estimate is {f(fc['next_month_reviews'],0)} review submissions for {fc['next_month']}. This simple forecast is uncertain and is not a product demand forecast.")
    else: para(f"Forecast unavailable: {fc.get('reason')}")
    if review_img: image(review_img); para('Figure 4. Monthly review submissions in the latest available period.',italic=True)
else: para('Review chunks were unavailable; no review-level trend or forecast was produced.')

page(); heading('10. Discussion, conclusions, and practical solution',1)
heading('10.1 Answers',2)
bullet('RQ1: Glycerin is the most frequent parsed token in the eligible Global Cosmetics skin-care text: 194 of 319 records (60.8%). This describes listed token frequency, not ingredient concentration or benefit.')
bullet('RQ2: The six-subcategory Welch ANOVA indicates differences in catalogue ratings, with a modest effect (about 2.6% of variation). The two largest subcategories, Moisturizers and Treatments, do not show a detectable mean or distribution difference in the separate two-group tests. The overall conclusion is driven by differences elsewhere in the six groups; Holm-adjusted pairs identify those comparisons.')
bullet('RQ3: Pearson indicates no linear price-rating association in skincare (r = −0.005; p = .808). Spearman indicates a weak positive rank association (rho = .130; p < .001). Regression explains less than 1% of rating variation. Price is not a dependable stand-alone explanation of rating.')
heading('10.2 Application solution',2)
para('The application should help users answer the questions quickly: show the most common skin-care ingredient and its denominator; compare category-level product rating summaries; and show price-rating association with a clear effect size and sample size. The detailed method sequence, assumptions, and test tutorials belong in the notebook/report. In the application, concise results must still distinguish product catalogue ratings from individual review scores and show that associations are not causal.')
heading('10.3 Recommendations',2)
bullet('Treat ingredient frequency as a prompt for further label checking, not as a recommendation about safety or effectiveness.')
bullet('Use category comparisons to describe the supplied catalogue. Do not infer that category membership causes a product rating.')
bullet('Do not market higher price as proof of better rating; the linear association is effectively zero and the rank pattern is weak.')
bullet('For stronger consumer conclusions, collect current, representative individual-review or survey data and account for product/brand clustering and confounders.')

page(); heading('11. Limitations and reproducibility',1)
heading('11.1 Limitations',2)
bullet('The Global Cosmetics local row count does not match the public dataset card/proposal count. Data version and any earlier source selection need confirmation.')
bullet('Ingredient text is incomplete in many records and uses crowd-sourced spelling. The token parser is intentionally conservative but cannot identify synonyms or correct source errors.')
bullet('Catalogue ratings are product-level averages. Using them does not permit conclusions about the distribution of individual customer ratings.')
bullet('Product records are not randomly sampled consumers. Results may reflect the catalogue, brands, category mix, and data collection period.')
bullet('The top six subcategories are selected by count; other subcategories are outside the main ANOVA. The pairwise intervals are not multiplicity-adjusted simultaneous intervals.')
bullet('Review submissions have strong volume changes and possible autocorrelation. The linear trend and three-month forecast are summaries, not a stable demand model.')
bullet('No causal design is used. Price, ingredients, category, and rating relationships may be confounded.')
heading('11.2 Reproducibility and files',2)
para('Notebook: notebooks/GLOW_GROW_FULL_ANALYSIS.ipynb. It locates both original and organized source paths, records actual dimensions, runs the cleaning and course methods, streams reviews, and builds application-ready results. Running all cells creates datasets/processed/global_cosmetics_analysis_ready.csv and datasets/processed/sephora_skincare_analysis_ready.csv without changing raw files. The processed directory is Git-ignored, so users regenerate these outputs locally.')
para('Application: from the repository root run `python backend/run.py`, then visit `http://127.0.0.1:8000`. The dashboard reads local files through the API; review text and author IDs remain server-side and are excluded from browser results.')
para('The notebook uses a fixed random seed for bootstrap demonstrations. It records the dataset dimensions and analysis scope so a changed local source can be detected. The app and report should be regenerated after replacing source files.')

page(); heading('12. References',1)
para('EduDevCommons. (n.d.). Global Cosmetics & Personal Care [Dataset]. Hugging Face Datasets. https://huggingface.co/datasets/EduDevCommons/global-cosmetics')
para('Inky, N. (n.d.). Sephora products and skincare reviews [Dataset]. Kaggle. https://www.kaggle.com/datasets/nadyinky/sephora-products-and-skincare-reviews')
para('Open Beauty Facts. (n.d.). Open Beauty Facts: Open database of cosmetics products. https://world.openbeautyfacts.org/')
para('SciPy community. (n.d.). Statistical functions (scipy.stats), including Mann–Whitney U and distribution tests. https://docs.scipy.org/doc/scipy/reference/stats.html')
para('Seabold, S., & Perktold, J. (2010). Statsmodels: Econometric and statistical modeling with Python. Proceedings of the 9th Python in Science Conference. https://www.statsmodels.org/')
para('Pandas development team. (n.d.). pandas documentation. https://pandas.pydata.org/docs/')
para('Matplotlib development team. (n.d.). Matplotlib documentation. https://matplotlib.org/stable/')
para('Course project instructions supplied by the lecturer: statistical workflow, Lectures 1–8, report structure, reproducibility, and academic integrity requirements.')

page(); heading('Appendix A. Team contributions',1)
para('Complete this table with the team’s actual member names and agreed percentages before submission. No names or percentages are invented in this draft.')
table(['Member name','Role / contribution','Contribution %'],[['________________________','Project lead / application / integration','_____'],['________________________','Data preparation / cleaning','_____'],['________________________','Statistical analysis / validation','_____'],['________________________','Storytelling / report / presentation','_____'],['________________________','Review / reproducibility / QA','_____']])
para('Total contribution should equal 100%. Describe specific work completed in the final submission.')
heading('Appendix B. AI-use statement',1)
para('Draft statement for team review: AI tools assisted with code review, organizing explanations, and preparing this report draft. The statistical values were calculated from the local project datasets by the Python notebook/backend code. Team members must inspect the code, verify the results, revise the report in their own words where needed, and be able to explain every method and conclusion during the presentation. Replace this statement if it does not accurately describe the team’s actual AI use.')
heading('Appendix C. Lecturer walkthrough',1)
bullet('Start at Overview: state the practical problem, objective, three questions, and scope.')
bullet('Open Dataset Explorer: show verified source dimensions and missingness, including the 3,913-versus-4,498 Global Cosmetics discrepancy.')
bullet('Open Ingredient Insights: explain Glycerin is frequent only among 319 parseable skin-care records, not every product.')
bullet('Open Statistical Results: report skincare subcategory ANOVA, small effect size, weak price findings, and review-versus-product units.')
bullet('Open the notebook for cleaning decisions, assumptions, test statistics, confidence intervals, EDA charts, and review time-series forecast error.')

# Page setup, styles, and footer page-number field.
sect=ET.SubElement(body,q(W,'sectPr')); ET.SubElement(sect,q(W,'footerReference'),{q(W,'type'):'default',q(R,'id'):'rIdFooter'}); ET.SubElement(sect,q(W,'pgSz'),{q(W,'w'):'11906',q(W,'h'):'16838'}); ET.SubElement(sect,q(W,'pgMar'),{q(W,'top'):'900',q(W,'right'):'1000',q(W,'bottom'):'900',q(W,'left'):'1000','header':'450','footer':'450','gutter':'0'})
styles=ET.Element(q(W,'styles'))
def style(sid,name,size,bold=False,color='38352F',font='Arial',based='Normal'):
    st=ET.SubElement(styles,q(W,'style'),{q(W,'type'):'paragraph',q(W,'styleId'):sid}); ET.SubElement(st,q(W,'name'),{q(W,'val'):name})
    if sid!='Normal': ET.SubElement(st,q(W,'basedOn'),{q(W,'val'):based})
    pp=ET.SubElement(st,q(W,'pPr')); ET.SubElement(pp,q(W,'spacing'),{q(W,'after'):'180','line':'300'}); rp=ET.SubElement(st,q(W,'rPr')); ET.SubElement(rp,q(W,'rFonts'),{q(W,'ascii'):font,q(W,'hAnsi'):font}); ET.SubElement(rp,q(W,'sz'),{q(W,'val'):str(size)}); ET.SubElement(rp,q(W,'color'),{q(W,'val'):color})
    if bold: ET.SubElement(rp,q(W,'b'))
style('Normal','Normal',22,color='38352F'); style('Title','Title',38,True,'35483A','Georgia'); style('Subtitle','Subtitle',26,False,'687460','Georgia'); style('Heading1','heading 1',30,True,'35483A','Georgia'); style('Heading2','heading 2',24,True,'52654D','Georgia'); style('ListBullet','List Bullet',21,False,'38352F')
footer=ET.Element(q(W,'ftr')); fp=ET.SubElement(footer,q(W,'p')); fpp=ET.SubElement(fp,q(W,'pPr')); ET.SubElement(fpp,q(W,'jc'),{q(W,'val'):'center'}); fr=ET.SubElement(fp,q(W,'r')); ET.SubElement(fr,q(W,'t')).text='Glow & Grow · Statistical Data Analysis · '; fr2=ET.SubElement(fp,q(W,'r')); fld=ET.SubElement(fr2,q(W,'fldChar'),{q(W,'fldCharType'):'begin'}); fr3=ET.SubElement(fp,q(W,'r')); ET.SubElement(fr3,q(W,'instrText'),{'{http://www.w3.org/XML/1998/namespace}space':'preserve'}).text=' PAGE '; fr4=ET.SubElement(fp,q(W,'r')); ET.SubElement(fr4,q(W,'fldChar'),{q(W,'fldCharType'):'end'})
rels=ET.Element(q(REL,'Relationships')); ET.SubElement(rels,q(REL,'Relationship'),{'Id':'rIdStyles','Type':'http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles','Target':'styles.xml'}); ET.SubElement(rels,q(REL,'Relationship'),{'Id':'rIdFooter','Type':'http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer','Target':'footer1.xml'})
for rid,i in image_rels: ET.SubElement(rels,q(REL,'Relationship'),{'Id':rid,'Type':'http://schemas.openxmlformats.org/officeDocument/2006/relationships/image','Target':f'media/image{i}.png'})
types=ET.Element(q(CT,'Types')); ET.SubElement(types,q(CT,'Default'),{'Extension':'rels','ContentType':'application/vnd.openxmlformats-package.relationships+xml'}); ET.SubElement(types,q(CT,'Default'),{'Extension':'xml','ContentType':'application/xml'}); ET.SubElement(types,q(CT,'Default'),{'Extension':'png','ContentType':'image/png'}); ET.SubElement(types,q(CT,'Override'),{'PartName':'/word/document.xml','ContentType':'application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml'}); ET.SubElement(types,q(CT,'Override'),{'PartName':'/word/styles.xml','ContentType':'application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml'}); ET.SubElement(types,q(CT,'Override'),{'PartName':'/word/footer1.xml','ContentType':'application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml'})
rootrels=ET.Element(q(REL,'Relationships')); ET.SubElement(rootrels,q(REL,'Relationship'),{'Id':'rId1','Type':'http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument','Target':'word/document.xml'})
with zipfile.ZipFile(OUT,'w',zipfile.ZIP_DEFLATED) as z:
    z.writestr('[Content_Types].xml',ET.tostring(types,encoding='utf-8',xml_declaration=True)); z.writestr('_rels/.rels',ET.tostring(rootrels,encoding='utf-8',xml_declaration=True)); z.writestr('word/document.xml',ET.tostring(doc,encoding='utf-8',xml_declaration=True)); z.writestr('word/styles.xml',ET.tostring(styles,encoding='utf-8',xml_declaration=True)); z.writestr('word/footer1.xml',ET.tostring(footer,encoding='utf-8',xml_declaration=True)); z.writestr('word/_rels/document.xml.rels',ET.tostring(rels,encoding='utf-8',xml_declaration=True))
    for i,data in enumerate(figs,1): z.writestr(f'word/media/image{i}.png',data)
print('Wrote',OUT,'bytes',OUT.stat().st_size,'with',len(figs),'figures')
print('Review summary:',json.dumps({'rows':rv.get('review_rows_read'),'dates':rv.get('date'),'trend':rv.get('monthly_trend'),'forecast':rv.get('forecast')},default=str))
