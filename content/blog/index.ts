export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  readingTime: string;
  category: string;
  content: string;
}

export const posts: BlogPost[] = [
  {
    slug: "uk-payroll-costs-explained",
    title: "The Real Cost of an Employee in the UK: A Complete Breakdown",
    description:
      "Most founders are shocked when they calculate the true cost of an employee. Beyond salary, there's employer NI, pension, holiday pay, sick pay, and more. Here's the full picture.",
    date: "2026-03-15",
    readingTime: "7 min read",
    category: "Payroll",
    content: `
When a founder hires their first employee at £35,000 a year, they think the cost is £35,000 a year.

It isn't.

The true cost of a £35,000 employee — once you account for employer National Insurance, pension contributions, holiday entitlement, statutory sick pay cover, and the admin overhead of running payroll — is closer to **£41,000–£43,000**. That's a 17–23% premium that most small business owners never properly plan for.

## The components of true employment cost

### 1. Employer National Insurance (NI)

Employer NI is currently charged at **13.8%** on earnings above £9,100 per year (the Secondary Threshold). For a £35,000 employee, that's roughly £3,578 in employer NI contributions alone.

Many founders confuse employee NI (deducted from the employee's pay) with employer NI (an additional cost on top of salary). They are different. Only employer NI comes out of your business.

### 2. Pension contributions

Under auto enrolment, employers must contribute a minimum of **3% of qualifying earnings** to each eligible employee's pension. Qualifying earnings are calculated on earnings between £6,240 and £50,270.

For a £35,000 employee, qualifying earnings are approximately £28,760, making your minimum pension contribution about **£863/year**. Most growing businesses pay 4–5% to stay competitive.

### 3. Holiday pay

Full-time employees are entitled to **28 days of paid annual leave** (including bank holidays in England). When you account for the fact that you're paying salary during days the employee isn't productive, this adds roughly 10–12% to the cost of their time.

### 4. Employer's liability insurance

Legally required once you have employees. Costs typically £500–£2,000/year depending on industry and headcount.

### 5. Recruitment costs

The average cost to hire a UK employee is **£8,500** once you factor in job board advertising, recruiter fees (often 15–20% of first-year salary), time spent interviewing, and onboarding. This is often ignored but has a massive impact on true cost of employment.

### 6. Sick pay and absence cover

The UK average employee takes 4.4 sick days per year. You'll pay Statutory Sick Pay (SSP) for these days — currently £116.75/week. If you need cover, that's an additional cost. Absence management is one of the most overlooked people costs.

## The total picture

| Cost component | Annual cost |
|---|---|
| Gross salary | £35,000 |
| Employer NI | £3,578 |
| Pension (min 3%) | £863 |
| Holiday cost (10%) | £3,500 |
| Employer's liability | £800 |
| **Total** | **£43,741** |

That's **£8,741 more** than the salary figure — and doesn't include recruitment, sick pay, or any benefits.

## Why this matters for UK SMEs

If you have 20 employees averaging £35,000 salary, your actual people cost is probably **£840,000–£875,000** per year — not the £700,000 the payroll number suggests.

That gap matters for cash flow planning, hiring decisions, and profitability. Most founders only discover it when they sit down with their accountant at year end.

**Paply calculates your true total people cost in real time**, breaking down every component so you always know the real number — not the salary figure.

Try the [People Cost Calculator](/intelligence) to see your own figure in under two minutes.
    `.trim(),
  },
  {
    slug: "salary-benchmarking-guide-uk-sme",
    title: "Are You Paying Market Rate? A Guide to Salary Benchmarking for UK SMEs",
    description:
      "How do you know if your salaries are competitive? Most small businesses don't — until their best people leave. Here's how to benchmark properly.",
    date: "2026-03-08",
    readingTime: "6 min read",
    category: "HR",
    content: `
The talent market doesn't care about your cash flow. If your salaries are below market, your best employees will eventually find out — and leave.

The problem is that most UK small businesses have no idea whether their pay is competitive. They set salaries based on what they paid last time, what they can afford, or gut feel. None of these are reliable signals.

## What is salary benchmarking?

Salary benchmarking is the process of comparing your employees' salaries against market data from comparable roles, industries, and regions. It answers one question: **are you paying enough to keep your team — and to attract the people you need?**

## Why SMEs struggle with benchmarking

Large businesses use specialist providers like Korn Ferry or Mercer, spending tens of thousands of pounds a year on salary data. That's not an option for most SMEs.

So small businesses are left with:
- **Job boards** (Glassdoor, Reed, Indeed salary tools) — noisy, unverified, skewed towards job seekers
- **Recruiter opinion** — useful but self-interested (higher salary = higher recruiter fee)
- **Gut feel** — not a data source

The result is that most SME salary decisions are made in the dark.

## The hidden cost of underpaying

Replacing an employee costs, on average, **£8,500–£12,000** once you factor in recruitment, notice periods, onboarding, and the productivity loss while the role is unfilled. For skilled roles, this rises to 50–200% of annual salary.

If an employee leaves because their salary was below market — and you could have fixed it for £3,000 a year — you've made an expensive mistake.

## How to benchmark effectively

### 1. Define the role clearly

"Marketing Manager" means different things in different businesses. Before comparing salaries, define:
- Level of seniority (junior, mid, senior, lead)
- Direct reports (if any)
- Scope of responsibility
- Required experience

### 2. Compare like for like

Filter data by:
- **Industry** — salaries in tech are 15–30% higher than equivalent roles in retail or hospitality
- **Region** — London salaries are typically 20–30% above the national average for the same role
- **Company size** — a Sales Director at a 10-person startup is different to one at a 500-person scaleup

### 3. Account for total compensation

Base salary is only part of the picture. Include:
- Pension contributions
- Private health insurance
- Equity / share options
- Flexible working value
- Training budget

A £40,000 job with 5% employer pension, private healthcare, and flexible working can be more competitive than a £44,000 job without those benefits.

### 4. Act on what you find

Benchmarking is useless without action. If you discover a role is below market:
- Prioritise a salary review for that employee
- Factor it into your next budget cycle
- Use it in retention conversations before the employee starts looking

## What good looks like

Best practice for UK SMEs is to:
- Review salary benchmarks annually, ideally in Q4 before the next year's budget
- Aim to sit at the **50th percentile** (median) as a minimum
- Target the **60th–75th percentile** for roles where attrition would be costly

**Paply's salary benchmarking tool** compares your salaries against 1,830+ UK companies filtered by industry, region, and company size — giving you a real signal on every role, not a guess.
    `.trim(),
  },
  {
    slug: "employer-ni-savings-salary-sacrifice",
    title: "How Salary Sacrifice Saves UK Employers (and Employees) Thousands in National Insurance",
    description:
      "Most UK small businesses are paying more employer NI than they have to. Salary sacrifice is HMRC-approved and could save a 20-person business £8,000+ a year.",
    date: "2026-03-01",
    readingTime: "8 min read",
    category: "Payroll",
    content: `
Salary sacrifice is one of the most powerful — and most underused — tools in the UK employer toolkit. Used correctly, it reduces both employer and employee NI contributions simultaneously, without anyone taking home less money (in real terms).

Yet most small businesses have never set it up. Here's why you should.

## What is salary sacrifice?

Salary sacrifice is an arrangement where an employee agrees to give up part of their gross salary in exchange for a non-cash benefit — most commonly pension contributions, cycle-to-work schemes, electric car leases, or childcare vouchers.

Because the employee's taxable pay is reduced, **both the employee and employer pay less National Insurance** on that amount.

It's HMRC-approved, widely used, and completely legal.

## How the maths works

Say an employee earns £40,000 and agrees to a £3,000 salary sacrifice for their pension (so they take home based on a £37,000 salary, but their pension still receives £3,000).

| | Without sacrifice | With sacrifice |
|---|---|---|
| Gross salary | £40,000 | £37,000 |
| Employer NI (13.8%) | £4,261 | £3,847 |
| **Employer NI saving** | — | **£414/year** |

The employee also saves employee NI (12% or 2%) on the sacrificed amount.

Across a team of 20 employees with average £35,000 salaries:
- Participation rate of 30% → ~6 employees
- Average sacrifice of £2,500/year
- **Employer NI saving: ~£2,070/year**

Push participation to 60%+ and the savings double.

## What can be salary sacrificed?

HMRC approves salary sacrifice for:

1. **Pension contributions** — the most common. Reduces employer and employee NI on every penny sacrificed.
2. **Cycle to work** — employees get a bike and accessories tax-free, up to £1,000 (or up to £2,500 for e-bikes).
3. **Electric vehicles** — company car schemes with very low benefit-in-kind tax rates (2–5% for pure EVs).
4. **Childcare** — employer-supported childcare, now mainly through Tax-Free Childcare accounts.
5. **Ultra-low emission vehicle charging** — workplace charging points are a HMRC-approved benefit.

## What salary sacrifice is NOT

Salary sacrifice doesn't reduce pay below the National Minimum Wage. And it must be a genuine, documented arrangement — not a cash supplement dressed up as a benefit.

The employee must genuinely give up salary in exchange for the benefit, and this must be agreed before the salary is paid (not retrospectively).

## Setting it up

The basic steps:

1. **Choose your benefits** — start with pension, as it's the simplest
2. **Update employment contracts** — salary sacrifice requires a formal contractual change
3. **Set up payroll correctly** — your payroll software must process the reduced gross correctly
4. **Communicate to employees** — make sure they understand the NI saving benefits them too

## The NI saving opportunity most businesses are missing

Paply's People Cost Calculator estimates the NI savings opportunity for your specific business based on headcount, average salary, and industry. For a typical 20-person UK SME, it's often **£6,000–£10,000 per year** — money that currently goes to HMRC unnecessarily.

The [People Cost Calculator](/intelligence) will show you your number.
    `.trim(),
  },
  {
    slug: "employee-benefits-small-business-uk",
    title: "Employee Benefits for UK Small Businesses: What You Can Actually Afford (and What Matters)",
    description:
      "You don't need a Google-style benefits package to keep your team happy. Here's what actually moves the needle for UK SME employees, and how to offer it without a big budget.",
    date: "2026-02-20",
    readingTime: "5 min read",
    category: "HR",
    content: `
Benefits used to be the domain of big companies with HR departments. Private health insurance, gym memberships, cycle-to-work — most small business owners assumed this was out of reach.

It isn't. And getting benefits right matters more than you might think.

## Why benefits matter more than salary (sometimes)

Research consistently shows that employees weigh total compensation — not just base salary — when deciding whether to stay or leave. In a 2024 survey of UK workers:

- **68%** said benefits were "important" or "very important" in their choice of employer
- **42%** had left a job in the past two years partly due to poor benefits
- **54%** said flexible working was the benefit they valued most

The implication is clear: a £38,000 salary with strong benefits often beats a £40,000 salary with nothing.

## The benefits that actually move the needle

### 1. Flexible working

Cost: £0. Value: enormous.

Flexible start/finish times and the ability to work from home occasionally are now baseline expectations for most knowledge workers. If you're not offering flexibility, you're losing candidates to employers who are — without even knowing it.

### 2. Pension above the minimum

The auto enrolment minimum is 3% employer contribution. Going to 4–5% costs a little more but signals that you care about your team's financial future. It also comes with NI savings via salary sacrifice.

### 3. Private health insurance

More accessible than you think. Group private medical insurance for a team of 10 can cost **£30–£60 per employee per month** — around £5,000–£7,000/year for the whole team. Employees value it highly, especially for faster access to specialist care.

As an employer, the premiums are a business expense.

### 4. Perks and discounts

Gym discounts, restaurant cashback, retail vouchers, and cinema tickets are available through employee benefits platforms at very low cost — often **£5–£10 per employee per month**. The perceived value to employees far outweighs the cost.

### 5. Mental health and EAP support

Employee Assistance Programmes (EAPs) give employees access to counselling, financial advice, and legal guidance confidentially. They typically cost **£1–£5 per employee per month** and are one of the most appreciated benefits when employees actually need them.

Absence due to mental health is one of the biggest hidden costs for UK SMEs. An EAP can reduce it.

### 6. Learning and development budget

A £500–£1,000 annual training budget per employee is both a genuine benefit and an investment in your team's capability. It also signals that you're committed to people's growth — which matters for retention.

## The benefits most businesses offer but shouldn't

- **Perks no one uses** — ping pong tables and office fruit bowls rank consistently low in employee surveys
- **Benefits that require too much friction** — if an employee needs to jump through hoops to use it, they won't
- **Generic one-size-fits-all packages** — a 22-year-old values different things than a 35-year-old with children

## Building a benefits strategy on a small business budget

The approach that works for most SMEs:

1. Start with what costs nothing (flexibility, recognition, communication)
2. Add pension above the minimum via salary sacrifice (saves you NI)
3. Layer in a perks and discounts platform (low cost, high perceived value)
4. Add private healthcare when you can afford it
5. Consider an EAP from day one

**Paply's Benefits Marketplace** gives SMEs access to big-company benefits at small-business prices — perks, discounts, EAP, and salary sacrifice all built into the platform.
    `.trim(),
  },
  {
    slug: "hmrc-payroll-compliance-checklist-2026",
    title: "HMRC Payroll Compliance for UK Small Businesses: The 2026 Checklist",
    description:
      "Getting payroll wrong doesn't just mean penalties — it means stressed employees, angry HMRC letters, and late nights fixing errors. Here's what you need to stay compliant in 2026.",
    date: "2026-02-10",
    readingTime: "9 min read",
    category: "Payroll",
    content: `
HMRC collected over £220 billion in PAYE and NI in the last tax year. Getting it wrong — even by accident — means penalties, interest charges, and the kind of letters that ruin a Monday morning.

Here's what you need to have in place for payroll compliance in the 2026/27 tax year.

## The fundamentals: what every employer must do

### 1. Register as an employer with HMRC

Before you can run payroll, you must register as an employer with HMRC. This gives you an employer PAYE reference number and accounts office reference. Registration is free and can be done online, but it can take up to 5 working days to process.

You must register **before your first payday** — you cannot backdate registration.

### 2. Run payroll and submit RTI every pay period

Real Time Information (RTI) means you must submit a Full Payment Submission (FPS) to HMRC **on or before** each payday, every pay period. No exceptions.

The FPS reports:
- Each employee's pay
- Tax deducted
- NI contributions (employee and employer)
- Student loan deductions
- Statutory pay (SSP, SMP, etc.)

**Late FPS submissions attract automatic penalties** starting from the first day late. For employers with fewer than 10 employees, the penalty is £100 per month of failure.

### 3. Calculate and deduct income tax correctly

Income tax is deducted via PAYE using the tax code assigned to each employee by HMRC. Common tax codes:
- **1257L** — standard personal allowance (£12,570 in 2026/27)
- **BR** — basic rate (20%) on all earnings (often used for second jobs)
- **0T** — no personal allowance (used when HMRC has no P45/P46 information)

If you receive a tax code change notice from HMRC, you must implement it from the next pay period.

### 4. Auto enrolment and pension compliance

If you employ anyone aged 22–66 earning above £10,000/year, you must auto enrol them into a qualifying workplace pension. Key obligations:

- Enrol eligible employees within **3 months** of their start date (or trigger date)
- Contribute a minimum of **3% employer contribution** on qualifying earnings
- Process opt-outs within 1 calendar month — and refund contributions where employees opt out within the 1-month window
- Re-enrol opted-out employees every **3 years** (re-enrolment date)
- Complete a **Declaration of Compliance** to The Pensions Regulator

### 5. Issue payslips

All employees are entitled to a payslip on or before their payday. Payslips must show:
- Gross pay
- All deductions (tax, NI, pension, other)
- Net pay
- The number of hours worked (if pay varies with hours)

Digital payslips are fully legal and accepted.

## Key dates for 2026/27

| Date | Obligation |
|---|---|
| 5 April 2026 | End of 2025/26 tax year |
| 6 April 2026 | Start of 2026/27 tax year — apply new tax codes and rates |
| 19 April 2026 | File final FPS or EPS for 2025/26 |
| 31 May 2026 | Issue P60s to all employees employed on 5 April 2026 |
| 6 July 2026 | File P11D forms for expenses and benefits in kind |
| 19 July 2026 | Pay Class 1A NI on benefits (if paying by cheque) |
| 22 July 2026 | Pay Class 1A NI on benefits (if paying electronically) |
| 31 January 2027 | Self assessment deadline (for directors) |

## Common compliance failures and how to avoid them

### Late or missing RTI submissions

The most common payroll error. Set up reminders for every payday — RTI must be submitted on or before that date, not after.

### Wrong tax codes

Using an old tax code because you missed a HMRC coding notice. Check your Government Gateway inbox weekly during the first quarter of the tax year.

### Forgetting the employer NI changes

The employer NI rate and secondary threshold have changed. Ensure your payroll software is updated for 2026/27 rates before 6 April 2026.

### Statutory pay errors

SSP, SMP (statutory maternity pay), SPP (statutory paternity pay), and ShPP (shared parental pay) all have specific calculation rules. Getting these wrong can result in employees being underpaid — and HMRC penalties.

### Not keeping records

HMRC requires you to keep payroll records for **3 years after the tax year they relate to**. This includes FPS submissions, P60s, P45s, and payslips.

## The right tool makes this manageable

Payroll compliance is non-trivial. The rules change annually, RTI requires precision, and the penalties for errors are real.

**Paply handles RTI submissions automatically**, applies the correct tax codes and rates from 6 April, and generates digital payslips — so your team always gets paid correctly and HMRC always gets their FPS on time.

No late-night panics. No correction letters. Just payroll that works.
    `.trim(),
  },
];

export function getPost(slug: string): BlogPost | undefined {
  return posts.find((p) => p.slug === slug);
}
