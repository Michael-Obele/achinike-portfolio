// Seed content built from Achinike's CV and verified GitHub repos.
// See plan/research.md in AI-Plans (local copy in ./plan/research.md, gitignored).
// All image URLs are URL-encoded (%20 for spaces) and verified HTTP 200 on 2026-12-12.

export interface Profile {
	id: number;
	name: string;
	roleLines: string[];
	headline: string;
	summary: string;
	email: string;
	githubUrl: string;
	mediumUrl: string | null;
	availability: string;
	experience: string[];
	education: string[];
	strengths: string[];
}

export interface Project {
	id: number;
	slug: string;
	title: string;
	summary: string;
	description: string;
	technologies: string[];
	githubUrl: string;
	mediumUrl: string | null;
	liveUrl: string | null;
	coverImageUrl: string;
	galleryUrls: string[];
	featured: boolean;
	sortOrder: number;
	published: boolean;
}

export interface Article {
	id: number;
	title: string;
	excerpt: string;
	url: string;
	source: string;
	imageUrl: string | null;
	publishedOn: string | null;
	sortOrder: number;
	published: boolean;
}

export interface SkillGroup {
	id: number;
	title: string;
	items: string[];
	sortOrder: number;
}

export interface SiteContent {
	profile: Profile;
	projects: Project[];
	articles: Article[];
	skillGroups: SkillGroup[];
	source: 'db' | 'seed';
}

function raw(repo: string, path: string): string {
	return `https://raw.githubusercontent.com/Future-Analyst/${repo}/master/${path.split(' ').join('%20')}`;
}

export const seedProfile: Profile = {
	id: 1,
	name: 'Achinike C. Adrain',
	roleLines: ['BI Developer', 'Power BI Developer', 'Data Analyst'],
	headline:
		'Results-driven BI developer turning raw data into Power BI dashboards that answer real business questions.',
	summary:
		'Freelance Business Intelligence developer skilled in Power BI dashboards, DAX measures and Power Query (M) modelling, backed by SQL and PostgreSQL. I build star and snowflake schemas, KPI-focused reports and documented data models, with Python, Pandas and NumPy for analysis. My work covers loan portfolio reporting, business performance analysis, sales and returns, sovereign debt analytics and sports analytics.',
	email: 'achinikechigozie22@gmail.com',
	githubUrl: process.env.PUBLIC_GITHUB_URL?.trim() || 'https://github.com/Future-Analyst',
	mediumUrl: process.env.PUBLIC_MEDIUM_URL?.trim() || null,
	availability: 'Freelance BI Developer \u2014 independent projects and BI solutions',
	experience: [
		'Freelance BI Developer \u2014 independent projects and BI solutions',
		'Power BI dashboards and reports built end to end: requirements, data modelling, DAX measures, and documented delivery'
	],
	education: [
		'B.Sc. Mathematics and Statistics',
		'M.Sc. Financial Engineering, World Quant University (US) \u2014 postgraduate studies ongoing'
	],
	strengths: [
		'Analytical problem solving',
		'Turning requirements into reporting',
		'Technical documentation',
		'Data quality',
		'Independent and team work',
		'Continuous learning'
	]
};

export const seedProjects: Project[] = [
	{
		id: 1,
		slug: 'bank-loan-portfolio-analysis',
		title: 'Bank Loan Portfolio Analysis and Performance Reporting System',
		summary:
			'SQL and Tableau analysis of loan applications, funded amounts and repayments, with good and bad loan segmentation and debt-to-income ratios by region, term, employment, purpose and homeownership.',
		description:
			'Loan applications, funded amounts and repayments analysed in SQL and reported in Tableau.\nGood and bad loan segmentation with debt-to-income ratios.\nBreakdowns by region, term, employment length, loan purpose and homeownership.\nA public Tableau dashboard is linked from the repository README.',
		technologies: ['SQL', 'Tableau', 'Data Analysis', 'Reporting'],
		githubUrl:
			'https://github.com/Future-Analyst/Bank-Loan-Portfolio-Analysis-and-Performance-Reporting-System',
		mediumUrl: null,
		liveUrl: null,
		coverImageUrl: raw(
			'Bank-Loan-Portfolio-Analysis-and-Performance-Reporting-System',
			'Bank loan Images/bank loan img 1.jpg'
		),
		galleryUrls: [
			raw(
				'Bank-Loan-Portfolio-Analysis-and-Performance-Reporting-System',
				'Bank loan Images/bank loan img 1.jpg'
			),
			raw(
				'Bank-Loan-Portfolio-Analysis-and-Performance-Reporting-System',
				'Bank loan Images/bank loan 3 img.jpg'
			),
			raw(
				'Bank-Loan-Portfolio-Analysis-and-Performance-Reporting-System',
				'Bank loan Images/Bank loan img 2.jpg'
			)
		],
		featured: true,
		sortOrder: 1,
		published: true
	},
	{
		id: 2,
		slug: 'comprehensive-business-performance-analysis',
		title: 'Comprehensive Business Performance Analysis',
		summary:
			'Multi-dimensional Power BI reporting across customer retargeting, product performance, store locations, sales team performance, transactions and time-based views, with DAX measures for revenue, COGS and gross profit.',
		description:
			'Customer retargeting analysis for customers with no purchase for 12+ days.\nProduct performance, store location and sales team views in Power BI.\nTransaction and time-based analysis with DAX measures for revenue, COGS and gross profit.\nBuilt on a star-schema data model modelled in Power Query.',
		technologies: ['Power BI', 'DAX', 'Power Query', 'Data Modelling'],
		githubUrl:
			'https://github.com/Future-Analyst/Comprehensive-Business-Performance-Analysis-Sales-Products-and-Customer-Retargeting',
		mediumUrl: null,
		liveUrl: null,
		coverImageUrl: raw(
			'Comprehensive-Business-Performance-Analysis-Sales-Products-and-Customer-Retargeting',
			'Documentation for regional sales/Home View.PNG'
		),
		galleryUrls: [
			raw(
				'Comprehensive-Business-Performance-Analysis-Sales-Products-and-Customer-Retargeting',
				'Documentation for regional sales/Home View.PNG'
			),
			raw(
				'Comprehensive-Business-Performance-Analysis-Sales-Products-and-Customer-Retargeting',
				'Documentation for regional sales/Location Analysis Dashboard.PNG'
			),
			raw(
				'Comprehensive-Business-Performance-Analysis-Sales-Products-and-Customer-Retargeting',
				'Documentation for regional sales/Product Analysis Dashboard img.PNG'
			),
			raw(
				'Comprehensive-Business-Performance-Analysis-Sales-Products-and-Customer-Retargeting',
				'Documentation for regional sales/Sales Team Analysis DashBoard.PNG'
			),
			raw(
				'Comprehensive-Business-Performance-Analysis-Sales-Products-and-Customer-Retargeting',
				'Documentation for regional sales/Time Range Analysis Dashboard.PNG'
			),
			raw(
				'Comprehensive-Business-Performance-Analysis-Sales-Products-and-Customer-Retargeting',
				'Documentation for regional sales/data model.PNG'
			)
		],
		featured: true,
		sortOrder: 2,
		published: true
	},
	{
		id: 3,
		slug: 'adventureworks-sales-and-returns-analysis',
		title: 'AdventureWorks Sales and Returns Analysis',
		summary:
			'Power BI sales and returns analysis covering revenue, transactions, quantity, profit margins, returned quantity, refunds and return rate.',
		description:
			'Sales and returns reporting in Power BI for AdventureWorks data.\nRevenue, transactions, quantity sold and profit margins.\nReturned quantity, refunds and return rate, with what-if views for returns scenarios.',
		technologies: ['Power BI', 'DAX', 'Power Query'],
		githubUrl: 'https://github.com/Future-Analyst/AdventureWorks-SalesAnalysis',
		mediumUrl: null,
		liveUrl: null,
		coverImageUrl: raw('AdventureWorks-SalesAnalysis', 'Backgrounds/Return Template.png'),
		galleryUrls: [
			raw('AdventureWorks-SalesAnalysis', 'Backgrounds/Return Template.png'),
			raw('AdventureWorks-SalesAnalysis', 'Backgrounds/T1.png'),
			raw('AdventureWorks-SalesAnalysis', 'Backgrounds/T2.png'),
			raw('AdventureWorks-SalesAnalysis', 'Backgrounds/What if 1.png'),
			raw('AdventureWorks-SalesAnalysis', 'Backgrounds/What if 2.png'),
			raw('AdventureWorks-SalesAnalysis', 'Backgrounds/tooltip 1.png')
		],
		featured: true,
		sortOrder: 3,
		published: true
	},
	{
		id: 4,
		slug: 'africa-sovereign-debt-analytics',
		title: "Africa's Sovereign Debt and Fiscal Sustainability Analytics",
		summary:
			"2025 10'Alytics Data Hackathon project analysing around 60 years of African debt, revenue, expenditure, growth, inflation and trade data in Power BI.",
		description:
			"2025 10'Alytics Data Hackathon entry on African sovereign debt and fiscal sustainability.\nAround 60 years of debt, revenue, expenditure, growth, inflation and trade data.\nPower BI dashboards comparing fiscal sustainability across countries and time.",
		technologies: ['Power BI', 'DAX', 'Power Query', 'Data Analysis'],
		githubUrl:
			'https://github.com/Future-Analyst/Africa-Sovereign-Debt-Fiscal-Sustainability-Analytics',
		mediumUrl: null,
		liveUrl: null,
		coverImageUrl: raw(
			'Africa-Sovereign-Debt-Fiscal-Sustainability-Analytics',
			'Templates/dashboard 1.png'
		),
		galleryUrls: [
			raw('Africa-Sovereign-Debt-Fiscal-Sustainability-Analytics', 'Templates/dashboard 1.png'),
			raw('Africa-Sovereign-Debt-Fiscal-Sustainability-Analytics', 'Templates/dashboard 2.png'),
			raw('Africa-Sovereign-Debt-Fiscal-Sustainability-Analytics', 'Templates/dashboard 3.png'),
			raw('Africa-Sovereign-Debt-Fiscal-Sustainability-Analytics', 'Templates/dashboard 4.png'),
			raw('Africa-Sovereign-Debt-Fiscal-Sustainability-Analytics', 'Templates/dashboard 5.png'),
			raw('Africa-Sovereign-Debt-Fiscal-Sustainability-Analytics', 'Templates/dash 1.png'),
			raw('Africa-Sovereign-Debt-Fiscal-Sustainability-Analytics', 'Templates/dash 2.png'),
			raw('Africa-Sovereign-Debt-Fiscal-Sustainability-Analytics', 'Templates/dash 3.png')
		],
		featured: true,
		sortOrder: 4,
		published: true
	},
	{
		id: 5,
		slug: 'ea-sports-fc-analytics',
		title: 'EA Sports FC Analytics',
		summary:
			'End-to-end Power BI, Power Query and DAX analysis of player ratings, potential, team strength, playing styles and position suitability across FIFA editions.',
		description:
			'Player ratings, potential and position suitability across FIFA editions.\nTeam strength and playing style analysis built with Power Query and DAX.\nA full dashboard template set, page by page, plus the underlying data model.',
		technologies: ['Power BI', 'Power Query', 'DAX'],
		githubUrl: 'https://github.com/Future-Analyst/EA-Sports-FC-Analytics-PowerBI',
		mediumUrl: null,
		liveUrl: null,
		coverImageUrl: raw('EA-Sports-FC-Analytics-PowerBI', 'assets/dashboard/page_1.png'),
		galleryUrls: [
			raw('EA-Sports-FC-Analytics-PowerBI', 'assets/dashboard/page_1.png'),
			raw('EA-Sports-FC-Analytics-PowerBI', 'assets/dashboard/page_2.png'),
			raw('EA-Sports-FC-Analytics-PowerBI', 'assets/dashboard/page_3.png'),
			raw('EA-Sports-FC-Analytics-PowerBI', 'assets/dashboard/page_4.png'),
			raw('EA-Sports-FC-Analytics-PowerBI', 'assets/dashboard/page_5.png'),
			raw('EA-Sports-FC-Analytics-PowerBI', 'assets/dashboard/page_6.png'),
			raw('EA-Sports-FC-Analytics-PowerBI', 'assets/dashboard/page_7.png'),
			raw('EA-Sports-FC-Analytics-PowerBI', 'assets/dashboard/page_8.png'),
			raw('EA-Sports-FC-Analytics-PowerBI', 'assets/dashboard/page_9.png'),
			raw('EA-Sports-FC-Analytics-PowerBI', 'assets/dashboard/page_10.png'),
			raw('EA-Sports-FC-Analytics-PowerBI', 'Dashboard_Templates/Home Page.png'),
			raw('EA-Sports-FC-Analytics-PowerBI', 'assets/model/data-model.png')
		],
		featured: true,
		sortOrder: 5,
		published: true
	}
];

export const seedSkillGroups: SkillGroup[] = [
	{
		id: 1,
		title: 'BI and reporting',
		items: [
			'Power BI Desktop and Service',
			'KPI development',
			'Drill-through',
			'Bookmarks',
			'Slicers'
		],
		sortOrder: 1
	},
	{
		id: 2,
		title: 'Modelling',
		items: ['Star schema', 'Snowflake schema', 'Fact and dimension tables', 'Power Query (M)'],
		sortOrder: 2
	},
	{
		id: 3,
		title: 'DAX',
		items: ['CALCULATE', 'FILTER', 'SUMX', 'DISTINCTCOUNT', 'Time intelligence'],
		sortOrder: 3
	},
	{
		id: 4,
		title: 'Databases',
		items: ['SQL', 'PostgreSQL', 'CTEs', 'Joins'],
		sortOrder: 4
	},
	{
		id: 5,
		title: 'Additional',
		items: ['Tableau', 'Machine learning', 'Predictive analytics', 'Generative AI concepts'],
		sortOrder: 5
	}
];

// No verified articles yet. The owner adds real article links in the dashboard;
// nothing is invented here.
export const seedArticles: Article[] = [];
