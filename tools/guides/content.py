# Text of the guides. Edit here, then run:  python tools/guides/build.py
# Figures checked 10 December 2026 against the pages listed in SOURCES. Re-check each April.

SOURCES = {
    "ssp": ("GOV.UK: Statutory Sick Pay, what you'll get", "https://www.gov.uk/statutory-sick-pay/what-youll-get"),
    "ssp_elig": ("GOV.UK: Statutory Sick Pay, eligibility", "https://www.gov.uk/statutory-sick-pay/eligibility"),
    "leave": ("GOV.UK: Taking sick leave", "https://www.gov.uk/taking-sick-leave"),
    "esa": ("GOV.UK: Employment and Support Allowance, what you'll get", "https://www.gov.uk/employment-support-allowance/what-youll-get"),
    "esa_elig": ("GOV.UK: Employment and Support Allowance, eligibility", "https://www.gov.uk/employment-support-allowance/eligibility"),
    "uc": ("GOV.UK: Universal Credit", "https://www.gov.uk/universal-credit"),
    "mh_ip": ("MoneyHelper: What is income protection insurance?", "https://www.moneyhelper.org.uk/en/everyday-money/insurance/what-is-income-protection-insurance"),
    "mh_ci": ("MoneyHelper: What is critical illness cover?", "https://www.moneyhelper.org.uk/en/everyday-money/insurance/what-is-critical-illness-cover"),
    "tax": ("HMRC manual IPTM6110: tax treatment of sickness and disability insurance", "https://www.gov.uk/hmrc-internal-manuals/insurance-policyholder-taxation-manual/iptm6110"),
    "tax_emp": ("HMRC manual IPTM6120: employers' schemes", "https://www.gov.uk/hmrc-internal-manuals/insurance-policyholder-taxation-manual/iptm6120"),
    "cidra": ("Consumer Insurance (Disclosure and Representations) Act 2012, section 2", "https://www.legislation.gov.uk/ukpga/2012/6/section/2"),
    "redundancy": ("GOV.UK: Statutory redundancy pay", "https://www.gov.uk/redundant-your-rights/redundancy-pay"),
}

GUIDES = [
{
"slug": "what-is-income-protection-insurance",
"h1": "What is income protection insurance?",
"title": "What Is Income Protection Insurance and How It Works",
"desc": "Income protection pays part of your income each month if illness or injury stops you working. How it works, what it covers and what it leaves out.",
"card": "What the cover pays, when it starts, how long it lasts and what it leaves out.",
"answer": "Income protection is insurance that pays you a monthly sum if illness or injury stops you working. It replaces part of your income, usually somewhere around half to two thirds, until you're well enough to go back or the policy's payment period ends.",
"body": """
<figure class="fig"><div class="stats">
<div><b>50% to 65%</b>of your income is what policies typically pay</div>
<div><b>4 to 52 weeks</b>common waiting periods before payments start</div>
<div><b>£123.25</b>the most Statutory Sick Pay gives an employee per week in 2026/27</div>
</div><figcaption>Sources: MoneyHelper; GOV.UK.</figcaption></figure>

<h2>How a claim works</h2>
<figure class="fig"><ol class="flow">
<li><b>You can't work</b>Illness or injury stops you doing your job, and a medical professional confirms it.</li>
<li><b>The waiting period runs</b>You chose its length when you bought the policy. Sick pay or savings carry you through it.</li>
<li><b>Monthly payments start</b>The insurer pays the agreed amount.</li>
<li><b>Payments stop</b>When you return to work, the payment period runs out, the policy ends or you retire, whichever comes first.</li>
</ol></figure>
<p>You can claim more than once while the policy is running. A bad back this year doesn't use up your cover for something else three years later.</p>

<h2>The choices that change what you get</h2>
<p><strong>How much it pays.</strong> You can't insure your whole income. The gap is deliberate, so that being off work never pays better than working.</p>
<p><strong>How long you wait.</strong> This is the <a href="/guides/income-protection-deferred-periods/">deferred period</a>. A longer wait means a lower premium.</p>
<p><strong>How long it pays for.</strong> Short-term policies stop after a set time on each claim, often one or two years. Long-term policies can carry on until retirement age.</p>
<p><strong>What counts as unable to work.</strong> This one gets overlooked and it matters most at claim time.</p>
<div class="compare"><table>
<thead><tr><th>Definition</th><th>The policy pays if you can't do</th></tr></thead>
<tbody>
<tr><th>Own occupation</th><td>your own job</td></tr>
<tr><th>Suited occupation</th><td>your own job or a similar one that fits your skills and experience</td></tr>
<tr><th>Any occupation</th><td>any work at all. It usually costs less and is harder to claim on</td></tr>
</tbody></table></div>

<h2>Who it suits, and who may not need it</h2>
<p>It's most useful if your household would struggle within a few months without your pay. That often means people with rent or a mortgage, and the <a href="/guides/sick-pay-if-you-are-self-employed/">self-employed</a>, who get no sick pay from an employer.</p>
<p>You may not need it if your employer pays you for a year or more when you're sick, your savings would cover a long absence, or someone else's income would comfortably pay the bills.</p>

<h2>What it doesn't cover</h2>
<ul>
<li>Losing your job through <a href="/guides/does-income-protection-cover-redundancy/">redundancy or unemployment</a>.</li>
<li>Anything the policy excludes, which can include <a href="/guides/income-protection-and-pre-existing-conditions/">conditions you already had</a>.</li>
<li>The first weeks or months of an absence, during the waiting period.</li>
<li>A one-off lump sum on diagnosis. That's <a href="/guides/income-protection-vs-critical-illness-cover/">critical illness cover</a>.</li>
</ul>
<p>Definitions and exclusions differ between insurers, so read the policy documents before you buy. You normally have 30 days to cancel for a full refund.</p>
""",
"sources": ["mh_ip", "ssp"],
"related": ["is-income-protection-worth-it", "income-protection-deferred-periods", "what-affects-the-cost-of-income-protection"],
},
{
"slug": "statutory-sick-pay-and-income-protection",
"h1": "Statutory Sick Pay and income protection: what's the difference?",
"title": "How Much Is Statutory Sick Pay? 2026/27 Rate and the Gap",
"desc": "Statutory Sick Pay is up to £123.25 a week for up to 28 weeks in 2026/27. Who gets it, what happens after, and where income protection fits.",
"card": "The 2026/27 rate, who qualifies and what it leaves you short.",
"answer": "In 2026/27, Statutory Sick Pay (SSP) is £123.25 a week or 80% of your normal weekly earnings, whichever is lower. Your employer pays it for up to 28 weeks. Income protection is separate insurance that you buy yourself, and it can pay a good deal more for much longer.",
"body": """
<h2>Who gets SSP</h2>
<p>You need to be classed as an employee, have done some work for your employer and have been ill for at least one full working day. Agency workers may qualify. If you're self-employed, you don't.</p>
<p>Tell your employer by their deadline, or within 7 days if they haven't set one, or you could lose some of it. Off for more than 7 days in a row? You'll need a fit note. Tax and National Insurance come out of SSP like normal pay.</p>
<p>Your contract may give you more. Plenty of employers pay full or half salary for a while, so check before assuming £123.25 is all you'd see.</p>

<h2>The gap in pounds</h2>
<figure class="fig panel"><span class="fig-title">One week off sick, someone who normally earns £600 a week before tax</span>
<ul class="bars">
<li class="alt"><span>Normal pay</span><span class="track"><i style="width:100%"></i></span><b>£600</b></li>
<li><span>SSP</span><span class="track"><i style="width:20.5%"></i></span><b>£123.25</b></li>
</ul><figcaption>The £600 wage is an invented example. The SSP rate is from GOV.UK, 2026/27.</figcaption></figure>
<p>That's a shortfall of £476.75 every week, before you've thought about rent.</p>

<h2>How the two compare</h2>
<div class="compare"><table>
<thead><tr><th></th><th>Statutory Sick Pay</th><th>Income protection</th></tr></thead>
<tbody>
<tr><th>Who pays</th><td>Your employer</td><td>An insurer</td></tr>
<tr><th>How much</th><td>Up to £123.25 a week</td><td>Typically 50% to 65% of your income</td></tr>
<tr><th>How long</th><td>Up to 28 weeks</td><td>A set period, or as far as retirement</td></tr>
<tr><th>Self-employed</th><td>Not available</td><td>Available</td></tr>
<tr><th>Cost to you</th><td>Nothing</td><td>A monthly premium</td></tr>
</tbody></table></div>

<h2>Using them together</h2>
<p>People often set the waiting period on an income protection policy to match their sick pay. If your employer pays full salary for six months, a 26-week wait means the insurance takes over as that stops, and you aren't paying for cover you wouldn't need.</p>
<p>Someone with SSP only has far less to lean on and may want a shorter wait, which costs more each month. Our guide to <a href="/guides/income-protection-deferred-periods/">deferred periods</a> goes through the trade-off.</p>

<h2>When SSP runs out</h2>
<p>You may be able to claim New Style Employment and Support Allowance or Universal Credit. See <a href="/guides/long-term-sick-pay/">what happens after 28 weeks</a>.</p>
""",
"sources": ["ssp", "ssp_elig", "mh_ip"],
"related": ["long-term-sick-pay", "income-protection-deferred-periods", "sick-pay-if-you-are-self-employed"],
},
{
"slug": "sick-pay-if-you-are-self-employed",
"h1": "Can you get sick pay if you're self-employed?",
"title": "Can You Get Sick Pay If You're Self-Employed?",
"desc": "Self-employed people can't get Statutory Sick Pay. The state benefits you may be able to claim instead, and how income protection works for you.",
"card": "No SSP, but there are other routes. What you can claim and how to cover the gap.",
"answer": "No. Statutory Sick Pay is only for employees. If you work for yourself and can't work, you may be able to claim New Style Employment and Support Allowance (ESA) or Universal Credit, or rely on savings or an insurance policy you set up beforehand.",
"body": """
<h2>What the state may pay</h2>
<p><strong>New Style ESA</strong> is open to self-employed people under State Pension age with a health condition that affects how much they can work, provided they've paid enough National Insurance, usually over the last two to three years.</p>
<figure class="fig"><div class="stats">
<div><b>up to £95.55</b>a week while your claim is assessed, if you're 25 or over (£75.65 if under 25)</div>
<div><b>13 weeks</b>the usual length of that assessment period</div>
<div><b>up to £145.90</b>a week afterwards if you're placed in the support group (£95.55 in the work-related activity group)</div>
</div><figcaption>New Style ESA rates, GOV.UK, checked December 2026.</figcaption></figure>
<p><strong>Universal Credit</strong> may be available instead of ESA or alongside it, depending on your household's circumstances. If you get both, the ESA is taken off your Universal Credit.</p>

<h2>Why it bites harder when you work for yourself</h2>
<p>Business costs don't stop because you have. Van payments, insurance, software subscriptions and unit rent all keep arriving. Clients may go elsewhere while you're away, so income can stay low for a while after you're back.</p>

<h2>How income protection works for the self-employed</h2>
<p>You pay a monthly premium. If illness or injury stops you working, the insurer pays you a monthly amount once the waiting period you chose has passed.</p>
<p>Three things deserve a closer look:</p>
<ul>
<li><strong>How your income is worked out.</strong> Insurers usually look at your taxable profit, or salary and dividends if you run a limited company, not your turnover. Keep your accounts and tax returns handy, and ask how a quiet year would be treated.</li>
<li><strong>The waiting period.</strong> With no sick pay behind you, a long wait has to be covered from savings. Work out how many weeks you could really manage.</li>
<li><strong>The definition of incapacity.</strong> "Own occupation" cover pays if you can't do your own job. For a plumber with a wrecked shoulder, that's very different from a policy that expects you to take desk work.</li>
</ul>

<h2>What it won't do</h2>
<p>It doesn't pay out because work dried up, a client didn't pay or the business closed. It covers illness and injury.</p>
""",
"sources": ["ssp_elig", "esa", "esa_elig", "uc", "mh_ip"],
"related": ["income-protection-deferred-periods", "what-is-income-protection-insurance", "is-income-protection-taxable"],
"cta": ("/self-employed-quote/", "Self-employed? Compare your options", "Answer a few questions about your work and the cover you want."),
},
{
"slug": "income-protection-vs-critical-illness-cover",
"h1": "Income protection vs critical illness cover",
"title": "Income Protection vs Critical Illness Cover",
"desc": "Income protection pays monthly when you can't work. Critical illness cover pays one lump sum for listed conditions. How to tell which gap you have.",
"card": "A monthly income or a one-off lump sum? The difference in practice.",
"answer": "Income protection pays you every month while illness or injury keeps you off work, whatever the condition, subject to the policy's terms. Critical illness cover pays a single lump sum if you're diagnosed with one of the conditions listed in the policy, whether or not you can work.",
"body": """
<figure class="fig"><div class="vs">
<div><h3>Income protection</h3><ul>
<li>Regular monthly payments</li>
<li>Triggered by being unable to work</li>
<li>Covers most illnesses and injuries that stop you working</li>
<li>Can be claimed more than once</li>
</ul></div>
<div><h3>Critical illness cover</h3><ul>
<li>One tax-free lump sum</li>
<li>Triggered by a listed diagnosis of a set severity</li>
<li>Only the conditions named in the policy</li>
<li>Pays out once, then the policy ends</li>
</ul></div>
</div><figcaption>Source: MoneyHelper.</figcaption></figure>

<h2>The same bad luck, two different results</h2>
<p>These two examples are invented to show the difference.</p>
<p>Sam hurts their back badly and can't work for eight months. A back injury isn't usually on a critical illness list, so that policy pays nothing. An income protection policy would start paying after the waiting period, provided Sam met its definition of being unable to work.</p>
<p>Alex has a heart attack that meets the policy's definition, recovers well and is back at work in six weeks. Critical illness cover pays the lump sum. Income protection with a 13-week wait pays nothing, because Alex returned before it ended.</p>

<h2>Where each one catches people out</h2>
<p>With critical illness cover, the list and the wording are everything. Some cancers, high blood pressure and broken bones are commonly left out, and many conditions only qualify once they reach a stated severity.</p>
<p>With income protection, check the definition of incapacity, the waiting period and how long a claim can run. A lower-priced policy may stop paying after a year or two.</p>

<h2>Can you have both?</h2>
<p>Yes. Some people use a lump sum to deal with a mortgage or changes to the home, and the monthly payments for everyday bills. If the budget only stretches to one, ask yourself which would hurt more: a large one-off cost, or months with no wage.</p>
<p>This site compares income protection. We don't quote for critical illness cover.</p>
""",
"sources": ["mh_ci", "mh_ip"],
"related": ["what-is-income-protection-insurance", "is-income-protection-worth-it", "income-protection-and-pre-existing-conditions"],
},
{
"slug": "income-protection-deferred-periods",
"h1": "Income protection deferred periods explained",
"title": "Income Protection Deferred Periods Explained",
"desc": "The deferred period is how long you wait before income protection starts paying. Common options, how it affects the price and how to choose one.",
"card": "The wait before payments start, and how to pick one that fits your sick pay.",
"answer": "The deferred period is the gap between stopping work and your first payment. The common choices are 4, 13, 26 and 52 weeks. The longer you're prepared to wait, the lower your premium.",
"body": """
<figure class="fig panel"><span class="fig-title">How long you'd be waiting</span>
<ul class="bars">
<li><span>4 weeks</span><span class="track"><i style="width:7.7%"></i></span><b>about 1 month</b></li>
<li><span>13 weeks</span><span class="track"><i style="width:25%"></i></span><b>about 3 months</b></li>
<li><span>26 weeks</span><span class="track"><i style="width:50%"></i></span><b>about 6 months</b></li>
<li><span>52 weeks</span><span class="track"><i style="width:100%"></i></span><b>1 year</b></li>
</ul><figcaption>The most common waiting periods, according to MoneyHelper. Some insurers offer others.</figcaption></figure>

<h2>How to choose</h2>
<p>Count how long you could pay your bills without a wage. Three things go into that number.</p>
<figure class="fig"><ol class="flow">
<li><b>Your sick pay</b>Check your contract. How many weeks at full pay, how many at half, and when does it drop to Statutory Sick Pay?</li>
<li><b>Your savings</b>Only count money you'd really be willing to spend on rent and food.</li>
<li><b>Other income</b>A partner's wage, or anything else that would keep coming in.</li>
</ol></figure>
<p>Pick a deferred period no longer than the answer.</p>

<h2>An example</h2>
<p>Invented, to show the arithmetic: your essential bills are £1,600 a month and you have £4,800 saved, with no sick pay beyond the statutory amount. The savings cover about three months. A 13-week wait is roughly as far as you can stretch. A 26-week wait would cost less each month, but leave around three months unpaid for.</p>

<h2>Things that trip people up</h2>
<ul>
<li>Payments are usually made monthly in arrears, so the first money may arrive a few weeks after the waiting period ends. Ask the insurer when it would actually land.</li>
<li>Changing jobs can leave you with a waiting period that no longer matches your sick pay. Review it when you move.</li>
<li>Going self-employed removes sick pay altogether. A 26-week wait chosen while employed may suddenly be far too long.</li>
</ul>
""",
"sources": ["mh_ip", "ssp"],
"related": ["statutory-sick-pay-and-income-protection", "what-affects-the-cost-of-income-protection", "sick-pay-if-you-are-self-employed"],
},
{
"slug": "what-affects-the-cost-of-income-protection",
"h1": "How much does income protection cost? What changes the price",
"title": "How Much Does Income Protection Cost? What Affects It",
"desc": "Your age, job, health, smoking and the choices you make about the cover all change the price of income protection. What you can and can't control.",
"card": "What pushes the premium up or down, and which parts you control.",
"answer": "There's no single price. Insurers set your premium from who you are (age, job, health, smoking) and what you ask for (how much, how soon and for how long). Two people wanting the same monthly benefit can pay very different amounts.",
"body": """
<h2>The parts you can't change much</h2>
<div class="compare"><table>
<thead><tr><th>Factor</th><th>Why it matters</th></tr></thead>
<tbody>
<tr><th>Age</th><td>The chance of a long illness rises as you get older.</td></tr>
<tr><th>Occupation</th><td>Manual and higher-risk work usually costs more than desk work.</td></tr>
<tr><th>Health</th><td>Insurers look at your current health, weight and family medical history.</td></tr>
<tr><th>Smoking</th><td>Smokers, and often recent ex-smokers, pay more.</td></tr>
</tbody></table></div>

<h2>The parts you choose</h2>
<figure class="fig"><div class="vs">
<div><h3>Brings the price down</h3><ul>
<li>A longer waiting period</li>
<li>A smaller monthly benefit</li>
<li>A shorter payment period per claim</li>
<li>A looser definition such as "any occupation"</li>
</ul></div>
<div><h3>Pushes it up</h3><ul>
<li>A short waiting period</li>
<li>Covering more of your income</li>
<li>Payments that can run to retirement</li>
<li>"Own occupation" cover</li>
</ul></div>
</div></figure>
<p>Each saving takes something away. "Any occupation" cover costs less because it's much harder to claim on: you'd have to be too ill to do any work at all.</p>

<h2>Fixed or changeable premiums</h2>
<p>Some policies fix your premium for the life of the cover. Others let the insurer raise it later. A fixed premium can cost a little more at the start, but you know what you'll be paying in ten years' time.</p>

<h2>How to keep it sensible</h2>
<p>Insure what you'd need, not the maximum on offer. Add up rent or mortgage, council tax, energy, food, travel and debt payments, then take away any income that would continue. Next, set the waiting period to match your sick pay.</p>
<p>Compare more than the price. Insurers use different rules for jobs and medical history, and the lower quote may come with a narrower definition or more exclusions.</p>
""",
"sources": ["mh_ip"],
"related": ["income-protection-deferred-periods", "is-income-protection-worth-it", "income-protection-and-pre-existing-conditions"],
},
{
"slug": "wage-protection-insurance",
"h1": "What is wage protection insurance?",
"title": "Wage Protection Insurance: How It Works",
"desc": "Wage protection is another name often used for income protection. What it pays, other names you'll see and the products it gets confused with.",
"card": "One of several names for similar cover, and the lookalikes to watch for.",
"answer": "\"Wage protection\" usually means income protection: a policy that pays part of your wage each month if illness or injury stops you working. The label isn't a fixed product, so check what a particular policy covers before assuming.",
"body": """
<h2>Names you'll come across</h2>
<div class="compare"><table>
<thead><tr><th>Name</th><th>What it usually means</th></tr></thead>
<tbody>
<tr><th>Income protection</th><td>Monthly payments if illness or injury stops you working.</td></tr>
<tr><th>Wage, salary or pay protection</th><td>Often the same thing under a friendlier name.</td></tr>
<tr><th>Short-term income protection</th><td>The same idea, with payments limited to a set time per claim, often one or two years.</td></tr>
<tr><th>Payment protection</th><td>Tied to a particular debt such as a loan or card, and covers those repayments rather than your wage.</td></tr>
<tr><th>Critical illness cover</th><td>A one-off lump sum for listed conditions. Not a wage replacement.</td></tr>
</tbody></table></div>

<h2>What to check on any of them</h2>
<ul>
<li>Does it cover illness and accidents, or accidents only? Accident-only policies leave out most reasons people are off for months.</li>
<li>How much of your wage does it pay? Typically 50% to 65%.</li>
<li>How long do you wait for the first payment?</li>
<li>When do payments stop?</li>
<li>Does it need you to be unable to do your own job, or any job?</li>
<li>What's excluded?</li>
</ul>

<h2>Does it cover losing your job?</h2>
<p>Income protection doesn't cover redundancy or unemployment. Some other insurance products do offer that, with their own limits. We explain this in <a href="/guides/does-income-protection-cover-redundancy/">does income protection cover redundancy?</a></p>
""",
"sources": ["mh_ip", "mh_ci"],
"related": ["what-is-income-protection-insurance", "does-income-protection-cover-redundancy", "income-protection-vs-critical-illness-cover"],
},
{
"slug": "is-income-protection-worth-it",
"h1": "Is income protection worth it?",
"title": "Is Income Protection Worth It? How to Decide",
"desc": "Whether income protection is worth it depends on your sick pay, savings and bills. Four questions to work it out, including when you can skip it.",
"card": "Four questions that tell you whether you need it, including when you don't.",
"answer": "It's worth it if losing your wage for several months would leave you unable to pay the bills. If your employer, your savings or someone else's income would carry you through a long absence, you may be paying for something you don't need.",
"body": """
<h2>Four questions</h2>
<figure class="fig"><ol class="flow">
<li><b>What would your employer pay?</b>Read your contract. Some pay full salary for months. Many pay Statutory Sick Pay only: up to £123.25 a week, for up to 28 weeks.</li>
<li><b>What do you have to spend each month?</b>Rent or mortgage, bills, food, travel, debts.</li>
<li><b>How long would your savings last?</b>Divide them by the monthly shortfall.</li>
<li><b>Who else could help?</b>A partner who could cover everything changes the answer.</li>
</ol></figure>

<h2>When it tends to make sense</h2>
<ul>
<li>You're self-employed, so there's no sick pay.</li>
<li>Your sick pay stops after a few weeks and your savings are thin.</li>
<li>Other people depend on your wage.</li>
<li>You have a mortgage or rent you couldn't meet on benefits.</li>
</ul>

<h2>When you could do without it</h2>
<ul>
<li>Your employer would pay you for a year or more.</li>
<li>Your savings would cover a long spell off work.</li>
<li>You could retire early.</li>
<li>Your household could live comfortably without your income.</li>
</ul>

<h2>The case against, honestly</h2>
<p>You may pay premiums for years and never claim. It won't help if you're made redundant. Some health conditions may be excluded, and a low-priced "any occupation" policy can be hard to claim on. None of that makes the cover poor value, but it's why the definition and exclusions deserve more of your attention than the monthly price.</p>
<p>State help exists too. If you can't work you may get Employment and Support Allowance or Universal Credit, though for most households that's well below a wage.</p>
""",
"sources": ["mh_ip", "ssp", "esa", "uc"],
"related": ["what-is-income-protection-insurance", "what-affects-the-cost-of-income-protection", "statutory-sick-pay-and-income-protection"],
},
{
"slug": "does-income-protection-cover-redundancy",
"h1": "Does income protection cover redundancy?",
"title": "Does Income Protection Cover Redundancy?",
"desc": "No. Income protection pays when illness or injury stops you working, not when you lose your job. What you can look at if redundancy is the worry.",
"card": "The short answer is no. What you can look at instead.",
"answer": "No. Income protection pays when illness or injury stops you working. It doesn't pay if you're made redundant, dismissed or can't find work.",
"body": """
<h2>Why people expect it to</h2>
<p>The name sounds like it should protect your income from anything. The policy is narrower than that: the trigger is your health.</p>
<div class="compare"><table>
<thead><tr><th>What happens</th><th>Does income protection pay?</th></tr></thead>
<tbody>
<tr><th>A long illness stops you working</th><td>Yes, subject to the policy's terms and waiting period</td></tr>
<tr><th>An injury stops you working</th><td>Yes, subject to the same conditions</td></tr>
<tr><th>You're made redundant</th><td>No</td></tr>
<tr><th>Your contract ends and isn't renewed</th><td>No</td></tr>
<tr><th>You resign</th><td>No</td></tr>
</tbody></table></div>

<h2>If redundancy is what worries you</h2>
<p><strong>Statutory redundancy pay.</strong> You'll normally get it if you're an employee with at least two years with your employer. It's half a week's pay for each full year worked under age 22, a week's pay for each year from 22 to 40, and a week and a half for each year from 41. Service counts up to 20 years. For redundancies from 6 April 2026, weekly pay is capped at £751 and the total at £22,530.</p>
<p>Check your contract as well, because some employers pay more.</p>
<p><strong>Other insurance.</strong> Some policies sold to cover loan or mortgage payments include unemployment. They tend to pay for a limited time and often won't pay if redundancy was already on the cards when you bought them. This site doesn't offer them.</p>
<p><strong>Savings and benefits.</strong> An emergency fund covers both redundancy and the waiting period on an income protection policy. Universal Credit may be available if your income drops.</p>

<h2>What if you're made redundant while you have a policy?</h2>
<p>Policies differ. Some let you carry on paying, some change how a claim is assessed while you're out of work. Ask your insurer before cancelling: a new policy later could cost more and may not cover conditions you've developed since.</p>
""",
"sources": ["mh_ip", "redundancy", "uc"],
"related": ["what-is-income-protection-insurance", "wage-protection-insurance", "is-income-protection-worth-it"],
},
{
"slug": "long-term-sick-pay",
"h1": "Long-term sick pay: what happens after 28 weeks?",
"title": "Long-Term Sick Pay: What Happens After 28 Weeks?",
"desc": "Statutory Sick Pay stops after 28 weeks. What you may be able to claim next, when to apply, the SSP1 form and how to prepare for a long absence.",
"card": "SSP stops at 28 weeks. What to claim next and when to apply.",
"answer": "Statutory Sick Pay stops after 28 weeks. If you're still too ill to work, you may be able to claim New Style Employment and Support Allowance (ESA), Universal Credit or both. You can apply for New Style ESA up to three months before your SSP ends.",
"body": """
<h2>The timeline</h2>
<figure class="fig"><ol class="flow">
<li><b>First 7 days</b>You don't need a fit note.</li>
<li><b>After 7 days</b>Give your employer a fit note.</li>
<li><b>By the start of week 23</b>If your SSP is expected to end before your illness does, your employer must send you form SSP1.</li>
<li><b>Up to three months before SSP ends</b>Apply for New Style ESA so payments can start as soon as SSP stops.</li>
<li><b>Week 28</b>SSP ends.</li>
</ol><figcaption>Source: GOV.UK.</figcaption></figure>

<h2>What ESA pays</h2>
<div class="compare"><table>
<thead><tr><th>Stage</th><th>Weekly amount, up to</th></tr></thead>
<tbody>
<tr><th>Assessment, usually 13 weeks, under 25</th><td>£75.65</td></tr>
<tr><th>Assessment, usually 13 weeks, 25 or over</th><td>£95.55</td></tr>
<tr><th>Afterwards, work-related activity group</th><td>£95.55</td></tr>
<tr><th>Afterwards, support group</th><td>£145.90</td></tr>
</tbody></table></div>
<p>You need to have paid or been credited with enough National Insurance, usually in the last two to three years. A private pension of more than £85 a week reduces the payment.</p>

<h2>Company sick pay</h2>
<p>Some employers pay more than the statutory amount, and for longer. It's in your contract or staff handbook. When it runs out, the pay can drop sharply, so find the date.</p>

<h2>Holiday while you're off</h2>
<p>You keep building up statutory holiday while you're off sick, and leave you couldn't take because of illness can be carried into the next year.</p>

<h2>Planning ahead</h2>
<p>Income protection with a 26-week deferred period is designed to start around the time SSP finishes. It has to be in place before you're ill: buying it once you're already off work won't cover that absence.</p>
""",
"sources": ["ssp_elig", "esa", "esa_elig", "leave", "ssp"],
"related": ["statutory-sick-pay-and-income-protection", "income-protection-deferred-periods", "what-is-income-protection-insurance"],
},
{
"slug": "is-income-protection-taxable",
"h1": "Is income protection taxable?",
"title": "Is Income Protection Taxable in the UK?",
"desc": "Payments from an income protection policy you pay for yourself are generally tax free. Employer-paid schemes are treated differently.",
"card": "Usually tax free if you paid the premiums yourself. Employer schemes differ.",
"answer": "If you buy the policy yourself and pay the premiums from taxed income, the payments are generally free of income tax. If your employer pays for the cover, what you receive is usually taxed like pay.",
"body": """
<div class="compare"><table>
<thead><tr><th>Who pays the premiums</th><th>Are the payments to you taxed?</th></tr></thead>
<tbody>
<tr><th>You, from your taxed income</th><td>Generally no</td></tr>
<tr><th>Your employer, through a work scheme</th><td>Usually yes</td></tr>
<tr><th>You and your employer together</th><td>The share that comes from your own contributions can be exempt</td></tr>
</tbody></table></div>

<h2>Your own policy</h2>
<p>HMRC's rules say payments from sickness and disability policies are generally tax free where the premiums came out of taxed income. There's no limit on the amount that can be received that way. The flip side is that you don't get tax relief on what you pay in.</p>
<p>This is one reason insurers cap the benefit well below your gross salary: a tax-free 60% goes further than it sounds.</p>

<h2>Through your employer</h2>
<p>With a group scheme, the employer holds the policy and passes the money on to you, normally through payroll, so tax and National Insurance apply. If you've been paying part of the premium yourself, ask your employer how that part is treated.</p>

<h2>Company directors</h2>
<p>If your limited company pays for a policy on you, the tax position isn't the same as a personal policy. Ask your accountant before deciding who pays.</p>

<div class="answer">This is general information, not tax guidance for your situation. Tax rules can change.</div>
""",
"sources": ["tax", "tax_emp"],
"related": ["what-is-income-protection-insurance", "sick-pay-if-you-are-self-employed", "what-affects-the-cost-of-income-protection"],
},
{
"slug": "income-protection-and-pre-existing-conditions",
"h1": "Can you get income protection with a pre-existing condition?",
"title": "Income Protection With a Pre-Existing Condition",
"desc": "You may still get income protection with an existing health condition. What insurers can do, why honest answers matter and what to ask.",
"card": "What an insurer might do, and why every question needs an honest answer.",
"answer": "Often, yes, though the terms may change. An insurer might offer standard cover, exclude that condition, charge more or turn the application down. It depends on the condition, how recent it was and which insurer you ask.",
"body": """
<h2>What might happen to your application</h2>
<div class="compare"><table>
<thead><tr><th>Outcome</th><th>What it means for you</th></tr></thead>
<tbody>
<tr><th>Standard terms</th><td>The condition makes no difference.</td></tr>
<tr><th>An exclusion</th><td>You're covered, but not for time off caused by that condition.</td></tr>
<tr><th>A higher premium</th><td>The condition is covered at a higher price.</td></tr>
<tr><th>Postponed or declined</th><td>This insurer won't offer cover now. Another may.</td></tr>
</tbody></table></div>

<h2>Answer every question fully</h2>
<p>By law, you must take reasonable care not to give an insurer wrong information when you apply. The insurer will check your medical history when you claim. If something important was left out or answered inaccurately, you might not be paid, which is the worst possible time to find out.</p>
<p>If you're not sure whether something counts, mention it. Dig out dates of appointments and prescriptions before you start.</p>

<h2>Questions worth asking</h2>
<ul>
<li>Is anything excluded, and exactly how is it worded? "Any back condition" is far wider than one named disc.</li>
<li>Will the exclusion be reviewed if I stay symptom free?</li>
<li>Would another insurer treat this differently?</li>
</ul>
<p>Insurers' rules vary a lot, and there are specialist brokers for people who've been turned down before.</p>

<h2>If you already have a policy</h2>
<p>Think carefully before replacing it. A new application is assessed on your health today, so something covered now may be excluded next time.</p>
""",
"sources": ["mh_ip", "cidra"],
"related": ["what-affects-the-cost-of-income-protection", "what-is-income-protection-insurance", "income-protection-vs-critical-illness-cover"],
},
]
