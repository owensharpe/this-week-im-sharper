---
title: "IaaS Is The New SaaS"
date: "2026-12-21"
subtitle: "Understanding the IaaS market, more on hybrid CLOs, private credit update, what is going on in Belgium, and hedge funds discover weekends."
tags: ["Tech", "Credit", "Politics", "Hedge Funds"]
image: "/images/compute.jpg"
imageAlt: "Google compute."
---

Happy holidays everyone! I always get incredibly effusive and jovial around this time of year, as it's one of the best moments to spend time with family and appreciate each other's company. I was thinking recently how much harder it may be to congregate with my family in the future if I'm off working somewhere else. Thus, it's important that I attempt to remain in the moment as much as possible.

Anyways, it was a little slower of a news week in what I gathered but also on my end. I (finally) wrapped up my semester and am home for a brief stint before I depart to New York for the next 7.5 months. I'll have a fun inaugural edition of my yearly predictions out next week, so this will be the final news issue of the calendar year. SURELY something eventful doesn't happen this week, but who knows.

## Understanding The IaaS Market

Infrastructure-as-a-Service, or IaaS, is in my view the story of this past year for newly blossomed company business models pertaining to AI. The idea behind this service is namely that as an IaaS company, you're renting virtualized infrastructure (servers, storage, networking) over the internet to customers who would rather pay by the hour (or sign a multi-year contract) than build and run their own data centers. The OG version of this is Amazon Web Services, Microsoft Azure and Google Cloud, which have been renting out servers for well over a decade. What's new is that the thing everyone wants to rent now is GPUs, and a whole crop of companies (CoreWeave, Nebius, Lambda, Nscale, the so-called "neoclouds") has popped up to do exactly that.

The numbers are kind of absurd. Cloud infrastructure spending hit $168B in the third quarter, up 55% from a year earlier, and the market has doubled in just eight quarters, [according to Synergy Research](https://www.crnasia.com/news-network/2026/cloud-market-share-q3-google-cloud-gains-as-aws-loses-ground-anthropic-and-spacex-crack-into-top-10). AWS still leads with 26% (down from 29%), followed by Azure at 19% and Google at a record 16%. But look further down the list: Oracle at 4%, SpaceX/xAI at 3%, and Anthropic and CoreWeave at 2% each. A rocket company and an AI lab are now top-10 cloud providers. What a time to be alive.

So why call it the new SaaS? Think about what made software-as-a-service the darling of the last decade: recurring revenue, sticky customers and fat margins. Private equity loved it so much that it loaded these companies up with debt, mostly in 2021 when rates were near zero (and we all know how that's going, which I get into in the CLO section below). Now AI is threatening the seat-based software model, and the money that used to chase SaaS is chasing the picks and shovels instead. The catch is that SaaS was asset-light. IaaS is about as asset-heavy as it gets. You have to buy the chips, build or lease the data center, and secure the power before a single dollar of revenue shows up, and the chips start losing value the day they're plugged in.

CoreWeave is the cleanest example of how the model works (and I've written about it [plenty](/issues/2026-10-27-tis-a-storm-upon-us)). In the third quarter it brought in $3.66B of revenue, up 168%, and it's sitting on roughly $132.5B of backlog. Sounds great! But it also lost $709M, and its interest expense was $846M against just $207M of operating income. A lot of that backlog is concentrated in a handful of names, too. Meta alone has a $21B contract with CoreWeave running through 2032, and up to $27B with Nebius over five years. Nebius also has a roughly $17.4B Microsoft contract through 2031, where delivery has now slipped to the second quarter of 2027. Nebius expects 75% to 85% of its 2027 capex to be funded by customer prepayments and asset-backed financing. So the customers and the lenders are paying for the buildout, and the neocloud sits in the middle hoping the math works out.

And the competition is getting weird. Meta said back in July that it would start selling its spare capacity, SpaceX/xAI is already renting out its Colossus data centers to Anthropic and Google, and now Nvidia, the company that sells everyone the shovels, [wants to rent instead of sell](https://www.khaleejtimes.com/business/nvidia-trades-chip-sales-for-rentals-taking-on-risks-of-aging-hardware) to some regional cloud providers, starting with its Vera Rubin systems. Jensen Huang's line was "A cloud provider cannot resell systems it does not own." Jim Chanos, the famous short seller, had my favorite response: "Please explain that neocloud 'moat' to me again." When your landlord, your biggest customer and your chip supplier all decide they want to be in your business, that's not a great sign for the middleman.

Nvidia isn't only renting, either. It's also quietly playing bank. [Per the FT](https://www.ft.com/content/a825f06a-ebb9-42d8-9cae-433dc71b181d):

> Earlier this year, Nvidia signed a contract with Amazon that gave the company 364 days to pay for deliveries of its most advanced graphics processing units, according to multiple people familiar with the deals.
>
> In a separate deal, Meta was given 90 days to pay for Nvidia's GPUs, the people said.

A full year to pay! Nvidia's normal terms are payment "generally due shortly after delivery," and it still got to book those sales as 2026 revenue. You can see it in the filings, too: accounts receivable more than doubled, and days sales outstanding (how long it takes to actually get paid) went from 51 days to 64 between the end of January and the end of October. The FT says Nvidia has become known as the "central bank of AI," and Bernstein's Stacy Rasgon explained why even the biggest customers want the help:

> "With hyperscalers in general, people overall have been getting concerned about financing, in part because the hyperscalers have kind of reached the limit of what their free cash flow can support," said Stacy Rasgon at Bernstein.

That somewhat tracks! Amazon has set up a secured loan facility of up to $80B to finance its chip purchases, and Meta said in October it would raise as much as $100B of equity on top of all the debt it's already issued.

If you know your dot-com history, vendor financing is a phrase that should make you a little uneasy. Lucent and Nortel lent heavily to the telecom carriers buying their equipment in the late '90s, and that ended about as well as you'd expect. I'm not saying Amazon is going to stiff Nvidia (it almost certainly won't), but when the shovel seller starts lending money to the people buying shovels, demand probably isn't as organic as the headline revenue makes it look. And all of this is happening while Nvidia's market cap has fallen $2.7T from its October peak, thanks in part to a leadership and national security scandal that saw Jensen Huang resign and then get reinstated (which, frankly, deserves its own section, but I'm not going to write about it since everyone already did).

The bond market has noticed. The WSJ says [warning signs in AI debt are making stock investors nervous](https://www.wsj.com/finance/investing/warning-signs-in-ai-debt-are-making-stock-investors-nervous-5a7c4515):

> The premium that investors demand to hold the bonds of companies like Oracle, SpaceX and CoreWeave over effectively risk-free U.S. Treasurys has roughly doubled since June.

Oracle's 10-year bonds now pay about 3.56 percentage points over Treasuries, compared with about 1.6 back in June. Microsoft, Alphabet and Amazon still borrow cheaply because they have giant core businesses to fall back on. Oracle's legacy business is a lot smaller, and CoreWeave doesn't have one at all. It's entirely an AI cloud company, which is why it's the riskiest of the bunch: some of its bonds due in 2032 have fallen from 100 cents on the dollar in June to around 77 cents, according to MarketAxess data cited by the WSJ. Meanwhile, the Nasdaq is still about 10% below its early-October record, and the Philly semiconductor index is down 30% from its late-June peak. Equity investors are waiting for credit to confirm the rally, and so far credit isn't playing along.

Who's actually buying all this debt? Increasingly, [hedge funds](https://www.bloomberg.com/news/articles/2026-12-19/in-an-ai-debt-deluge-hedge-funds-gain-more-sway-credit-weekly). Companies have raised more than $600B of debt globally to fund AI this year, and the usual buyers (pensions and insurers) are reportedly "fatigued." So banks have leaned on the fast money: one bank estimates hedge funds bought about 14% of new US investment-grade bond sales this year, up from 12% last year and 8% six years ago. Barclays' Scott Schulte summed it up:

> "In a world where we're tapping every pocket of capital, hedge funds have played a critical role in our ability to help fund the AI buildout."

The problem is that hedge funds flip bonds fast, and that tends to make new deals trade worse once they're out (SpaceX's June bond and Paramount Skydance's October deal are the examples Bloomberg points to). The US high-grade index is down 1.2% this year after gaining 7.8% in 2025, and Wall Street is expecting another record year of supply in 2027.

So where do I land? The old SaaS problem was too much debt stacked on businesses whose revenue AI might eat. The new IaaS problem is a business that starts out mostly debt, with revenue from a handful of customers, sitting on an asset that depreciates while rental prices fall and the biggest players in tech line up to compete with it. IaaS might be the new SaaS in terms of hype. I'm just not sure it's the new SaaS in terms of margins.

## More On Hybrid CLOs

Back in October, I wrote about how [Blackstone was cooking up a hybrid CLO](/issues/2026-10-06-the-manic-media-medley) that mixes broadly syndicated loans with private credit, and to put it lightly, I wasn't a fan. Well, it's December, and the hybrid CLO is no longer a science experiment. Sona Asset Management did one in Europe back in August, Blackstone followed with its own European deal earlier this month, and on Friday we got [the first one in the US](https://www.bloomberg.com/news/articles/2026-12-18/clo-mixes-private-credit-syndicated-debt-in-first-for-us-market):

> The first US collateralized loan obligation to blend private and broadly syndicated loans was sold to investors Friday, underscoring how the private credit boom is reshaping debt markets.
>
> Palmer Square Capital Management issued the $304 million deal, while JPMorgan Chase & Co. helped arrange the transaction. The vehicle will eventually target an even split of private and syndicated loans, and its maximum private credit exposure is capped at 60%, according to people familiar with the structure.

Palmer Square should ring a bell. It's the same $37B credit firm that Goldman was [in talks to buy](https://www.bloomberg.com/news/articles/2026-09-22/goldman-in-talks-to-buy-37-billion-credit-firm-palmer-square) back in September, which I also wrote about in [that very same October issue](/issues/2026-10-06-the-manic-media-medley). So both of my October CLO sections have now smashed together into one deal. Either I have a great eye for these things, or the CLO world is a lot smaller than it looks (it's probably the latter).

The part that caught my eye, though, is the CCC bucket:

> The largest and highest-rated portion of the Palmer Square hybrid CLO will pay 1.45 percentage points over the floating-rate benchmark. To account for the large share of private credit loans, the deal has an overall CCC limit of 17.5%, but will cap the CCC bucket for broadly syndicated loans at the typical 7.5%, according to the people familiar.

A typical CLO can only hold about 7.5% of its portfolio in CCC-rated loans before its tests start to bite. This one keeps that limit for the syndicated loans, but lets the overall bucket run all the way up to 17.5%. Do the math, and that extra room can only be filled by private loans, which are the ones that get marked less often and with a lot less transparency. So a CLO with more room for the junkiest of junk, where the junk is also the hardest to price. Cool!

JPMorgan's James Greenfield, who helped arrange the deal, pitched it like this:

> "Private credit and syndicated loans are increasingly the same borrowers with different delivery mechanisms," Greenfield said.

Palmer Square's CEO said basically the same thing in the [press release](https://www.financialcontent.com/article/bizwire-2026-12-18-palmer-square-prices-first-us-hybrid-clo), calling the two markets "increasingly interchangeable." And sure, they're interchangeable right up until you need to sell one of them. A syndicated loan has a price every day. A private loan has a price whenever the manager says it does. Palmer Square's Matt Bloomfield told Bloomberg that "that's where the market is headed and we want to get out as far in advance of it as we can," and more managers are expected to follow in the coming months. I believe him. I just hope the people buying these know which "delivery mechanism" they're actually getting.

So why is everyone suddenly doing this? Because the plain vanilla CLO has [basically stopped making money](https://www.bloomberg.com/news/articles/2026-12-15/profit-starved-clo-managers-experiment-with-new-deal-structures), and Barclays' Gavin Zhu thinks hybrids are part of the fix:

> "Hybrid CLOs can help alleviate a key issue that plagued CLOs for the past several years: the difficulty of sourcing assets."

Apollo's Scott Kleinman was even more direct:

> "Excess spreads have really been squeezed out of that market."

A quick refresher on how a CLO makes money. The manager buys a pool of leveraged loans and funds it by selling debt tranches (e.g., AAA all the way down to BB), with the equity sitting at the very bottom. The equity holders get whatever is left over once the loans have paid their interest and the tranches have been paid theirs. That leftover is the "arbitrage." When loan spreads get squeezed (repricings, not enough new buyout loans to go around) and the cost of the CLO's own debt doesn't fall by as much, that leftover shrinks toward nothing. And that's where we are now: average excess returns on US CLOs fell to 1.4%, down from just under 15% in 2023, according to Barclays. CLO equity returns are well into negative territory.

So managers are getting creative. Private loans pay more, which is the whole point of the hybrid. The two European hybrids earn average asset spreads of about 4% and 4.4% according to KBRA, versus about 3.5% on a standard European CLO, with funding costs that are broadly the same. Others are slicing up tranches to sell to insurers: 23 deals in the fourth quarter split their BBB tranche, nearly triple a year earlier, and managers are splitting single-As as well because of NAIC rule changes. Meanwhile, Apollo has issued about $40B of its own multi-asset securitizations (AMAPS) since May, and Athene is moving money out of CLOs and into them. Zhu put it best: "We are seeing managers squeeze every last [basis point] out of the arbitrage."

My October concerns still stand. Mixing private and public loans under one roof means private information can leak into the hands of public analysts, and investors can lock up their money in something that looks mostly public today and quietly drifts private tomorrow. But now I've got a new one. That bigger CCC bucket is showing up right as the loan market is getting uglier. Fitch expects leveraged loan defaults to climb to 5.5% to 6.0% in 2027, and the sector everybody is worried about is software. The WSJ says [risky loans to software companies are getting battered](https://www.wsj.com/finance/investing/risky-loans-to-software-companies-are-getting-battered-7298fdf0):

> The artificial-intelligence boom has pummeled software company debt, and the consequences are landing squarely on the portfolios of pension funds, insurance companies and university endowments.
>
> Write-downs of private software loans have reached their highest level since the Covid-19 pandemic, according to exclusive data from MSCI. As of the second quarter, 14% of those loans had been marked down by 20% or more, and 9% had lost at least half of their value.

That works out to roughly $20B or more of paper losses if MSCI's sample holds for the whole $2T private credit market, and about 17% of the holdings MSCI tracks are tech companies, mostly smaller software providers. It's also eating into the whole point of private credit. MSCI's private credit fund index returned 1.7% in the second quarter, barely ahead of the 1.4% on a Bloomberg index of public investment-grade bonds. You're supposed to get paid a lot more than that for owning riskier, less liquid loans. D.A. Davidson's Gil Luria explained what's happening to the borrowers, whose customers are cutting subscriptions to free up money for AI tools:

> "All of a sudden they are not getting the cash flow so they can't service the debt."

The syndicated market is hurting too. Software loans there trade around 88 cents on the dollar per PitchBook LCD, about 7 cents below the broader leveraged loan index, and names like Qlik and Perforce have done a lot worse than cybersecurity names like Sophos. As one consultant put it to the WSJ, "Not all debt is created equal."

And Bloomberg points out that the [SaaSpocalypse risk is back](https://www.bloomberg.com/news/articles/2026-12-18/saaspocalypse-risk-returns-as-huge-debt-wall-meets-higher-rates). There's a $270B wall of software debt (leveraged loans, private credit and junk bonds) coming due by 2030, with more than $100B of it due by the end of 2028. Among application software companies in the Russell 3000, 44% didn't earn enough in the first half to cover their interest payments, the first increase in three years. Middle-market software revenue growth slowed to 2.7% in the third quarter, down from about 9% two years ago, per the Golub Capital Altman Index. Apollo's Torsten Slok called it a "double whammy" of AI disruption and higher-for-longer rates, which is about as clean a summary as you'll get. Some lenders are even asking private equity firms for lists of the SaaS companies they plan to walk away from. And the standoff over who eats the losses is real, per Carlyle's Mark Jenkins:

> "Nobody on either side, debt or equity, wants to blink at this point in time."

You can see it in the single-B market too. Single-B spreads bottomed at 270bp on September 21, a few days after the Fed's September hike, and have widened 146bp since:

![ICE BofA single-B option-adjusted spread, June 17 to December 17, 2026, with September 21 to December 17 measured](/images/issues/2026-12-21/single-b-spread.png "Single-B spreads bottomed at 270bp on September 21, days after the Fed's September hike. They've widened 146bp since, to 416bp.")

Of course, where there's blood, you'd imagine there'd be something to clean it up (idk, like vultures?). [Distressed debt funds are gearing up](https://www.bloomberg.com/news/articles/2026-12-15/distressed-debt-funds-are-gearing-up-for-once-in-career-bonanza) for what some of them are calling a once-in-a-career opportunity. Here's CVC Marathon's Bruce Richards:

> "We're entering a period now that will be the best vintage of opportunistic credit that we've seen in over a decade."

And Schwab's Collin Martin, on why this time could be different from 2020:

> "There's no Fed coming to the rescue right now."

About $100B of debt in Bloomberg's US high-yield index that matures between 2027 and 2031 already trades at distressed levels. Distressed funds had $68.9B of fresh cash as of September, per Preqin, and 117 vehicles were out raising another $51B or so at the end of November. The funny part is that only about 10 new distressed funds have actually closed their fundraising this year, compared with 17 last year and 56 in 2020. So the opportunity is supposedly huge, and yet the money is piling into fewer and fewer hands. Mudrick Capital's Jason Mudrick said it himself: "It's really become a big boys game." When the playbook is liability management exercises and coercive restructurings, which Fitch expects more of next year, size is the whole game, and the lenders on the other side of those deals (hello, CLOs) are usually the ones getting squeezed.

So, bye bye traditional CLO? Not quite yet. But the vanilla version is getting harder and harder to justify, and what's replacing it is more private, more CCC and a whole lot more complicated. I said it in October and I'll say it again: I just never love the idea of mixing public and private under the same umbrella. I love it even less when the umbrella has a hole in it.

## Private Credit Update

Apollo's big retail private credit fund is [limiting redemptions again](https://www.bloomberg.com/news/articles/2026-12-21/apollo-limits-private-credit-fund-redemptions-as-13-3-seek-exit). Straight from Apollo's own [shareholder letter](https://www.sec.gov/Archives/edgar/data/0001837532/000119312526505277/d212276d8k.htm):

> …repurchase requests declined for the second consecutive quarter to approximately 13.3% of shares outstanding…
>
> …ADS will honor repurchase requests for 5% of shares outstanding, or approximately $0.7 billion…

The fund is Apollo Debt Solutions BDC, a non-traded BDC with about $25B of assets, and this is the fourth quarter in a row that requests came in above the cap: 11.2% in the first quarter, a 16.8% peak in the second, 14.7% in the third and now 13.3%.

For those who don't spend their free time reading BDC filings (I don't blame you), here's how it works. Non-traded BDCs are sold to wealthy retail investors as "semi-liquid," which means the fund offers to buy back up to 5% of its shares each quarter. If more than 5% of investors want out, everyone gets prorated and has to get back in line next quarter. So "semi-liquid" really means liquid right up until a lot of people want their money at the same time, which is exactly the moment you'd want it to be liquid. Think of it as everyone running for the door.

To be fair to Apollo, it's spinning this as good news, and it has a point. Requests have now fallen for two straight quarters, and Apollo estimates the "vast majority" of this quarter's requests are re-tenders from people already stuck in line. An investor who first asked out in the first quarter and kept re-tendering will have gotten about 84% of their money back by year-end. The portfolio also looks fine on paper: almost entirely first-lien, 96% floating rate, non-accruals at 1.1% of cost, a 42% average loan-to-value and 2.5x interest coverage. Blackstone's BCRED saw requests of about 9% this quarter, and Oaktree's Strategic Credit fund came in under its cap at 4.9%, so this isn't an industry-wide run either.

But the number I keep looking at is the NAV. The fund's net assets were $13.5B at the end of November, down from $14.8B at the end of last year, and NAV per share has slipped from $24.40 to $23.53. And there's already a secondary auction running for the fund's shares through January 21, with bids allowed at 5% to 10% below NAV (Apollo hasn't endorsed it). If people are willing to take a 10% haircut just to skip the line, that tells you something about how badly some of them want out. And that's actually mild. The WSJ notes that BDCs are trading at more than a 20% discount to their reported valuations, per a Cliffwater index. When the market price and the manager's price are 20% apart, I know which one I trust.

The bigger issue for 2027 is what Bloomberg is calling [private credit's rates paradox](https://www.bloomberg.com/news/articles/2026-12-17/private-credit-outlook-higher-rates-in-2027-can-bring-profit-pain). Almost all direct lending is floating rate, tied mostly to SOFR, so when the Fed hikes, lenders earn more interest. Great for the $1.8T direct lending industry, right? Not if the borrowers can't actually pay it. Moody's Marc Pinto laid it out:

> "Rates are likely to be higher for longer, refinancing costs will remain elevated and we think higher interest rates will bite at the lower end of the speculative grade spectrum."

PGIM's Greg Peters added the part that worries me most:

> "The more risky parts of credit just aren't getting the attention, not getting the access to funding."

The data is already turning. Morningstar DBRS says 19% of the private credit borrowers it rates are now distressed, up from 15% a year ago. KBRA, which tracks more than 3,000 sponsor-backed borrowers, says its measure of companies in or near default is at its highest since it started tracking in 2023, and the share of downgraded companies has risen for five straight months, to nearly 17% in November from 11% in June. Lincoln International found that about half of the loans maturing in 2026 and a third of those maturing in 2027 are marked below 90 cents on the dollar. That lines up with what I wrote [last issue](/issues/2026-12-13-do-you-see-what-i-see) about KBRA reporting the biggest quarterly jump in private credit defaults on record.

So go back to that Apollo portfolio. 96% floating rate sounds great when the Fed is hiking, and it is great, until it's the reason your borrowers stop paying. The higher income and the higher defaults come from the exact same place.

And speaking of KBRA (and Apollo), the FT has a great piece this week on [how retirees' savings are ending up in AI debt](https://www.ft.com/content/d01b989c-c6d6-4597-bb6e-4486629576e7), and on the rating agencies that make it possible. It opens with Barbara Wallace, an 80-year-old retiree in Nevada whose pension was taken over by Athene, Apollo's insurer, three years ago. Last month Apollo raised $44B of debt to buy Nvidia chips and lease them to SpaceX, and Wallace's reaction was better than most analysts':

> "It kind of reminds me of the 2008 [subprime] mortgage crisis," she says. "Apollo keeps saying these things are good investments. Well, yeah, in 2008 they said those were good triple-A investments. Some were good, the rest of them were garbage."

The machine essentially works like this. Insurers have to hold capital against their investments, and the better the rating, the less capital they need to hold. So if you're a private capital firm that owns an insurer, you really want your deals rated investment grade. And there's a lot of demand to feed: JPMorgan estimates tech companies will need almost $7T over the next five years for data centers and chips, while insurers are sitting on trillions of dollars of annuity money looking for a home. The SpaceX deal got an upper-medium investment-grade rating from Moody's and KBRA, largely because of SpaceX's own rating and because the lease makes SpaceX keep paying even if the chips break. CoreWeave had borrowed $2.8B on one of its chip loans by June, and US insurers provided nearly $900M of it, according to S&P's Tim Zawacki. CoreWeave's co-founder has even called the insurance tranche "unlimited," which is a sentence that should make any insurance regulator sweat.

The problem is what's behind some of these ratings. More and more deals get confidential "private letter ratings" from smaller agencies instead of public ratings from the big three, and those ratings don't seem to mean quite the same thing:

> In a paper in September, economists at the Chicago Fed studying bonds' performance found that such confidential ratings are systematically higher than public ones, carrying additional investment risk equivalent to roughly three full rating notches, partly because of lower liquidity.

Three notches! For context, the gap between A- (solidly investment grade) and BB+ (the top of junk) is only four.

Then there's KBRA's work on Project Big Sky, a roughly $35B debt package backing Anthropic's lease of Google chips that Apollo and Athene led in June. According to KBRA's private report, which the FT saw, KBRA rated the senior debt A and the junior debt (which relies on Anthropic alone) BB+. Then it gets weird:

> Even though the Big Sky debt is being repaid from Anthropic's chip lease payments, KBRA did not count the roughly $7bn-a-year lease among the AI lab's borrowings, describing the AI lab as "debt free".
>
> The report did not mention a far larger $125bn chip lease Anthropic had signed with Broadcom three months earlier.

So the lease that's literally paying the debt back didn't count as debt. KBRA also estimated Anthropic's cash at $67B when its IPO filings later showed almost double that. One investor told the FT, "We definitely take KBRA's ratings with a grain of salt." KBRA's chief rating officer, William Cox, said the FT's questions "reflect a fundamental misunderstanding of corporate credit analysis."

To be fair to KBRA, lowballing a borrower's cash isn't the kind of mistake that makes a rating too generous. Leaving out a $125B lease is a different story, though, and the bigger point stands that when a better rating unlocks cheaper capital, someone is always going to go shopping for one. The NAIC warned Congress about exactly that three years ago. Texas law professor Andrew Granato had the line of the article: "It turns out you are able to get away with quite a lot by making your assets more opaque." Put that next to a 17.5% CCC bucket in a hybrid CLO and a "semi-liquid" fund with a 5% gate, and you start to see the theme of this whole issue.

## What Is Going On In Belgium?

Honestly, the Belgians are asking the same question. On December 12, King Philippe accepted Prime Minister Bart De Wever's resignation, and his five-party "Arizona" coalition (which took 239 days to form in the first place) [officially collapsed](https://www.euronews.com/2026/12/12/belgian-government-collapses-as-king-accepts-pm-bart-de-wevers-resignation) after it couldn't agree on a budget. [Here's De Wever](https://www.cnn.com/2026/12/12/europe/belgium-resigns-budget-deadlock-latam-intl), who didn't exactly hide his frustration:

> "I was genuinely convinced that a reasonable and balanced compromise was achievable but unfortunately the political will to reach one was lacking," De Wever said in a post on X.
>
> "My disappointment regarding this is profound. I will not sugarcoat it for you. The political crisis in which we find ourselves is serious and it comes at the worst possible moment," he said, urging all the political parties to do some deep reflection.

The fight was over money, as these things usually are. Belgium needs to find more than €10B of savings by 2029 to get its deficit under control (and De Wever recently told parliament that number is now €13B, thanks to rising interest rates and inflation, which is a theme this issue just can't escape). The coalition had been going back and forth on it since missing its budget deadline in October. De Wever actually offered to resign back on November 2, but the King refused and sent everyone back to the table. Four of the five parties eventually agreed on an outline, but Vooruit, the Flemish socialists, wouldn't sign. On December 11, their chair Conner Rousseau rejected the final proposal over changes to wage indexation, deeper healthcare cuts and, in his view, not asking enough of millionaires. MR's Georges-Louis Bouchez says the remaining gap was under €1B. So a government fell over less than €1B, in a country that needs to find thirteen times that. Sounds about right.

Why does this matter for anyone outside Belgium? Because the fiscal picture is genuinely ugly. Belgium ran a 5.2% of GDP deficit in 2025, which was the largest in the eurozone, edging out France at 5.1%. Its debt is around 108% of GDP, and the European Commission's autumn forecast has the deficit widening to 5.5% in 2027 and 5.7% in 2028 if nothing changes. Debt is forecast at 113.4% of GDP next year, behind only Greece, Italy and France in the eurozone, and climbing toward 116% the year after. Moody's (to A1) and S&P (to AA-) both downgraded Belgium back in April, and when Fitch [affirmed its A+ rating](https://www.brusselstimes.com/2416720/fitch-maintains-belgiums-a-rating-but-warns-of-political-uncertainty) in November, it specifically flagged "a high degree of political uncertainty." Well, now you've got a lot more of it.

The bond market reaction has been fairly calm so far, all things considered. The 10-year yield touched 4.08% on the Monday after the collapse, up from around 3.5% six months ago, and the spread over German Bunds widened 7bp to about 95bp. What I find interesting is that Belgium still borrows about 38bp cheaper than France, even with a bigger deficit. I'm not sure how long that holds if this drags on, and ING already thinks there won't be a new government [before autumn 2027](https://www.intellinews.com/comment-belgian-governments-collapse-puts-2027-fiscal-repair-at-risk-as-snap-election-odds-rise-ing/), which means basically no fiscal progress next year. If this sounds familiar, it's because France went through its own budget-driven government collapse back in late 2024, and its spreads haven't exactly enjoyed the experience.

Even the military shopping list is frozen. Politico reports that [Belgium put its US fighter jet purchase on ice](https://www.politico.eu/article/belgium-puts-us-fighter-jet-purchase-on-ice-after-government-collapse/) after the collapse. The caretaker government postponed a planned cabinet discussion on buying 11 more F-35As (on top of the 34 already ordered), which Defence Minister Theo Francken had put in his defense plan back in July, according to [Brussels Morning](https://brusselsmorning.com/belgium-caretaker-cabinet-delays-e4b-f-35-deal-in-brussels-2026/107872/). A caretaker government is only supposed to handle day-to-day business, and a multibillion-euro jet order isn't exactly day-to-day.

So what happens now? De Wever is running a caretaker government (he called it ["a political purgatory"](https://brusselssignal.eu/2026/12/belgian-pm-de-wever-opens-door-to-state-reform-and-snap-elections/)), funded through "provisional twelfths," which basically means the government can spend one-twelfth of the old budget each month until there's a new one. He's pushing toward snap elections, most likely in March, though the French-speaking parties are already fighting over how to get there. And even if there is an election, don't hold your breath for a new government. Belgium holds the world record for the longest government formation ever at 541 days, back in 2010 and 2011. And the polls aren't great for the establishment either: an Ipsos poll of Flanders has the far-right Vlaams Belang at 30%, well ahead of De Wever's N-VA at about 22%.

And then there's the Russia angle, which is where Belgium punches way above its weight. Euroclear, the clearing house based in Brussels, holds about [€204B of frozen Russian government assets](https://kyivindependent.com/russias-legal-siege-over-assets-continues-costing-euroclear-hundreds-of-millions-of-euros-in-2026/), by far the largest pile anywhere. A year ago, De Wever was the guy who blocked the EU's plan to use those assets for a "reparations loan" to Ukraine, worried that Belgium would be left holding the legal risk. This month's EU summit [punted on Ukraine financing](https://en.interfax.com.ua/news/general/1253708.html) to an extraordinary summit in late January, and this week Ukraine said it would pause its push to use the frozen assets, citing Belgium's political situation. So the biggest pot of money that could fund Ukraine is now sitting in a country that doesn't currently have a functioning government. Fantastic.

## Hedge Funds Discover Weekends

This one is just cool. Hedge funds are [chasing returns in 24/7 markets](https://www.bloomberg.com/news/articles/2026-12-16/hedge-funds-in-24-7-markets-find-no-easy-path-to-rich-returns), specifically perpetual futures ("perps") on stocks and commodities that trade around the clock on crypto exchanges. Volume in these hit a record $1.1T in November. The trade is a classic, being that you short the perp, buy the actual shares, and collect the funding payments that leveraged retail longs pay to stay in their positions.

The problem is that everyone figured it out. Funding on SK Hynix perps fell from about 81% annualized to around 13%, and Samsung perps flipped from paying shorts 44% a year to charging them. On top of that, the practical stuff is a nightmare. Your shares sit at a broker and your perps sit on a crypto exchange, so a gain on one side can't cover a loss on the other in real time, and one manager's Korean trade ran into the simple problem that it's hard to get your hands on Korean won over the weekend. It turns out the hardest part of trading 24/7 is that the rest of the financial system still takes Saturdays off.

Merry Christmas!

Best,

ODS
