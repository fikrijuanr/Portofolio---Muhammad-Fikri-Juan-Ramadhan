export type ProjectCategory =
  | 'ERP System Operations'
  | 'IT Support & Troubleshooting'
  | 'Network Infrastructure'
  | 'Network Monitoring'
  | 'AI-Assisted Web Applications'
  | 'Business Tools & Automation';

export interface ProjectScreenshot {
  id: string;
  url: string;
  caption: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  isPlaceholder: boolean;
  objective: string;
  role: string;
  approach: string;
  tools: string[];
  description: string;
  outcome: string;
  projectUrl: string;
  screenshots: ProjectScreenshot[];
}

export interface ToolCategory {
  id: string;
  category: string;
  description: string;
  items: {
    id: string;
    name: string;
    status: 'confirmed' | 'placeholder';
    note?: string;
  }[];
}

export interface TimelineEntry {
  id: string;
  company: string;
  position: string;
  period: string;
  responsibilities: string[];
  achievements: string[];
  relevantProjects: string[];
}

export interface SocialLinkItem {
  id: string;
  label: string;
  platform: 'email' | 'linkedin' | 'github' | 'instagram' | 'website' | 'custom';
  value: string;
  href: string;
}

export interface PortfolioConfig {
  identity: {
    brandMark: string;
    fullName: string;
    title: string;
    tagline: string;
    alternativeHeadline: string;
    heroHeadlineLines: [string, string, string];
    heroIntro: string;
    professionalIntro: string;
    aboutTitle: string;
    aboutParagraphs: string[];
    portraitUrl: string;
    portraitIsPlaceholder: boolean;
  };
  contact: {
    headline: string;
    supportingText: string;
    email: string;
    links: SocialLinkItem[];
  };
  tools: ToolCategory[];
  projects: ProjectItem[];
  journey: {
    visibleWhenEmpty: boolean;
    entries: TimelineEntry[];
  };
}

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'ERP System Operations',
  'IT Support & Troubleshooting',
  'Network Infrastructure',
  'Network Monitoring',
  'AI-Assisted Web Applications',
  'Business Tools & Automation',
];

export const DEFAULT_PORTFOLIO_CONFIG: PortfolioConfig = {
  identity: {
    brandMark: 'Muhammad Fikri Juan Ramadhan',
    fullName: 'Muhammad Fikri Juan Ramadhan',
    title: 'IT SYSTEMS & INFRASTRUCTURE SPECIALIST',
    tagline: 'Connecting Business Operations, IT Infrastructure & Digital Solutions.',
    alternativeHeadline: 'Understanding Systems. Solving Problems. Building Solutions.',
    heroHeadlineLines: ['TECHNOLOGY', 'WITHOUT', 'LIMITS.'],
    heroIntro:
      'From supporting enterprise ERP operations and maintaining network infrastructure to exploring AI-powered application development, I focus on making technology work in practical ways.',
    professionalIntro:
      'I am an IT professional working across enterprise ERP operations, IT support, network infrastructure, NOC operations, and AI-assisted application development. My interests and capabilities combine technical problem-solving with an understanding of business operations, helping organizations maintain reliable systems and explore practical digital solutions.',
    aboutTitle: 'MORE THAN JUST IT SUPPORT.',
    aboutParagraphs: [
      'My professional interests extend beyond traditional IT support.',
      'I am interested in how enterprise systems support business processes, how network infrastructure keeps organizations connected, and how artificial intelligence can help create useful applications.',
      'From ERP operations and technical troubleshooting to network engineering and AI-assisted development, I enjoy exploring practical ways to connect technology with real operational needs.',
    ],
    portraitUrl: '/src/assets/images/about_specialist_portrait_1796013978271.jpg',
    portraitIsPlaceholder: true,
  },
  contact: {
    headline: "LET'S BUILD SOMETHING USEFUL.",
    supportingText:
      "Have a technology challenge, an interesting project, or an opportunity to collaborate? Let's connect.",
    email: '',
    links: [
      {
        id: 'email',
        label: 'Email',
        platform: 'email',
        value: 'Configure your email address',
        href: '',
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        platform: 'linkedin',
        value: 'Configure LinkedIn profile URL',
        href: '',
      },
      {
        id: 'github',
        label: 'GitHub',
        platform: 'github',
        value: 'Configure GitHub profile URL',
        href: '',
      },
      {
        id: 'instagram',
        label: 'Instagram',
        platform: 'instagram',
        value: 'Configure Instagram handle',
        href: '',
      },
    ],
  },
  tools: [
    {
      id: 'erp-systems',
      category: 'ERP & Enterprise Systems',
      description:
        'Enterprise business workflows connecting procurement, purchase orders, inventory tracking, and accounting operations.',
      items: [
        {
          id: 'erp-po',
          name: 'Purchase Order & Procurement Workflows',
          status: 'confirmed',
        },
        {
          id: 'erp-inv',
          name: 'Inventory & Stock Monitoring',
          status: 'confirmed',
        },
        {
          id: 'erp-acc',
          name: 'Accounting Process Alignment',
          status: 'confirmed',
        },
        {
          id: 'erp-platform-slot',
          name: 'Specific ERP Platform (Editable)',
          status: 'placeholder',
          note: 'Add the exact ERP software you work with in Customize Portfolio.',
        },
      ],
    },
    {
      id: 'network-engineering',
      category: 'Network Engineering',
      description:
        'Core connectivity, IP addressing, routing/switching concepts, and structured troubleshooting across local and wide area links.',
      items: [
        {
          id: 'net-lan-wan',
          name: 'LAN / WAN Architecture',
          status: 'confirmed',
        },
        {
          id: 'net-tcpip',
          name: 'TCP/IP & Connectivity Diagnostics',
          status: 'confirmed',
        },
        {
          id: 'net-config',
          name: 'Network Configuration & Troubleshooting',
          status: 'confirmed',
        },
        {
          id: 'net-vendor-slot',
          name: 'Hardware & Router Stack (Editable)',
          status: 'placeholder',
          note: 'Add confirmed network vendors or operating systems you use.',
        },
      ],
    },
    {
      id: 'it-infrastructure',
      category: 'IT Infrastructure',
      description:
        'End-user hardware, workstation software, operational reliability, and structured technical problem resolution.',
      items: [
        {
          id: 'infra-support',
          name: 'Hardware & Software Diagnostics',
          status: 'confirmed',
        },
        {
          id: 'infra-maint',
          name: 'IT System Maintenance',
          status: 'confirmed',
        },
        {
          id: 'infra-user',
          name: 'ERP & Operational User Support',
          status: 'confirmed',
        },
        {
          id: 'infra-stack-slot',
          name: 'OS & Directory Stack (Editable)',
          status: 'placeholder',
          note: 'Add confirmed operating systems, virtualization, or directory tools.',
        },
      ],
    },
    {
      id: 'noc-monitoring',
      category: 'NOC & Monitoring',
      description:
        'Continuous visibility over infrastructure availability, early incident detection, and structured escalation workflows.',
      items: [
        {
          id: 'noc-ops',
          name: 'NOC Operations & Triage',
          status: 'confirmed',
        },
        {
          id: 'noc-incident',
          name: 'Incident Detection & Availability Checks',
          status: 'confirmed',
        },
        {
          id: 'noc-tool-slot',
          name: 'Monitoring Platform (Editable)',
          status: 'placeholder',
          note: 'Add your confirmed NOC or alerting platforms.',
        },
      ],
    },
    {
      id: 'ai-development',
      category: 'AI Development',
      description:
        'Practical use of AI coding tools to move from operational ideas to working web interfaces and internal utilities.',
      items: [
        {
          id: 'ai-coding',
          name: 'AI-Assisted Coding & Prototyping',
          status: 'confirmed',
        },
        {
          id: 'ai-workflow',
          name: 'Workflow Automation Exploration',
          status: 'confirmed',
        },
        {
          id: 'ai-tools-slot',
          name: 'Preferred AI Dev Tools (Editable)',
          status: 'placeholder',
          note: 'Add specific AI assistants or model APIs you build with.',
        },
      ],
    },
    {
      id: 'web-app-dev',
      category: 'Web Application Development',
      description:
        'Building clean, responsive web tools and user-friendly interfaces that address day-to-day operational needs.',
      items: [
        {
          id: 'web-ui',
          name: 'Web Interface Development',
          status: 'confirmed',
        },
        {
          id: 'web-tools',
          name: 'Business Tools & Prototypes',
          status: 'confirmed',
        },
        {
          id: 'web-stack-slot',
          name: 'Frameworks & Hosting (Editable)',
          status: 'placeholder',
          note: 'Add confirmed languages, frameworks, or databases.',
        },
      ],
    },
  ],
  projects: [
    {
      id: 'proj-erp-template',
      title: 'Enterprise ERP Workflow & Support Documentation',
      category: 'ERP System Operations',
      isPlaceholder: true,
      objective:
        'Template entry for documenting an ERP operations case study covering purchasing, purchase orders, stock monitoring, and accounting handoffs.',
      role: 'Editable Role — e.g., ERP Operations & User Support',
      approach:
        'Replace this editable template with your actual workflow mapping, user troubleshooting steps, or operational process improvements.',
      tools: ['ERP Operational Workflows', 'PO & Inventory Mapping', 'User Support'],
      description:
        'Placeholder layout demonstrating how ERP operational projects appear in this gallery. Upload screenshots of anonymized process flows or interfaces using the Upload Screenshot button.',
      outcome: 'Editable — Add verified operational outcome when available.',
      projectUrl: '',
      screenshots: [
        {
          id: 'ss-erp-1',
          url: '/src/assets/images/project_erp_systems_1796013979696.jpg',
          caption: 'Illustrative ERP workflow concept (replace with your screenshot)',
        },
      ],
    },
    {
      id: 'proj-support-template',
      title: 'IT Support & System Troubleshooting Playbook',
      category: 'IT Support & Troubleshooting',
      isPlaceholder: true,
      objective:
        'Template entry for showcasing structured technical support, hardware/software issue resolution, and ERP user assistance.',
      role: 'Editable Role — e.g., IT Technical Support Specialist',
      approach:
        'Document how recurring technical issues are diagnosed from initial user report through root-cause isolation and restored operation.',
      tools: ['System Troubleshooting', 'Hardware & Software Support', 'User Assistance'],
      description:
        'Editable project card ready for real support documentation, troubleshooting checklists, or service improvement notes.',
      outcome: 'Editable — Add verified resolution impact when available.',
      projectUrl: '',
      screenshots: [],
    },
    {
      id: 'proj-network-template',
      title: 'LAN / WAN Infrastructure & Connectivity Case Study',
      category: 'Network Infrastructure',
      isPlaceholder: true,
      objective:
        'Template entry for presenting real network configuration, TCP/IP troubleshooting, and connectivity design work.',
      role: 'Editable Role — e.g., Network Infrastructure Specialist',
      approach:
        'Replace with your confirmed network topology diagrams, segmentation notes, or connectivity troubleshooting methodology.',
      tools: ['LAN / WAN', 'TCP/IP', 'Network Configuration'],
      description:
        'Placeholder entry for network engineering work. Upload your own network diagrams or configuration evidence directly inside the project view.',
      outcome: 'Editable — Add verified connectivity outcome when available.',
      projectUrl: '',
      screenshots: [
        {
          id: 'ss-net-1',
          url: '/src/assets/images/project_network_noc_1796013980464.jpg',
          caption: 'Illustrative infrastructure visual (replace with your diagram)',
        },
      ],
    },
    {
      id: 'proj-noc-template',
      title: 'NOC Incident Detection & Availability Workflow',
      category: 'Network Monitoring',
      isPlaceholder: true,
      objective:
        'Template entry for detailing network monitoring practices, incident triage, and infrastructure availability support.',
      role: 'Editable Role — e.g., NOC Operations',
      approach:
        'Outline how alerts are verified, connectivity paths are tested, and incidents are escalated or resolved to protect uptime.',
      tools: ['Network Monitoring', 'Incident Detection', 'Infrastructure Availability'],
      description:
        'Editable NOC operations case study template. Attach anonymized monitoring screenshots or response runbooks as evidence.',
      outcome: 'Editable — Add verified operational result when available.',
      projectUrl: '',
      screenshots: [],
    },
    {
      id: 'proj-ai-template',
      title: 'AI-Assisted Operational Web Prototype',
      category: 'AI-Assisted Web Applications',
      isPlaceholder: true,
      objective:
        'Template entry for showcasing web applications and interactive prototypes built with AI-assisted coding workflows.',
      role: 'Editable Role — e.g., AI-Assisted Application Builder',
      approach:
        'Describe the business or IT pain point, how AI tools accelerated interface and logic prototyping, and how the app was tested.',
      tools: ['AI-Assisted Coding', 'Web Interface Development', 'Prototyping'],
      description:
        'Placeholder layout for AI-assisted web applications. Upload live application screenshots and add a working demo link when ready.',
      outcome: 'Editable — Add prototype feedback or deployment link.',
      projectUrl: '',
      screenshots: [
        {
          id: 'ss-ai-1',
          url: '/src/assets/images/project_ai_prototype_1796013980043.jpg',
          caption: 'Illustrative application architecture (replace with app screenshot)',
        },
      ],
    },
    {
      id: 'proj-automation-template',
      title: 'Internal Business Tool & Workflow Helper',
      category: 'Business Tools & Automation',
      isPlaceholder: true,
      objective:
        'Template entry for practical internal utilities, checklist tools, or workflow automation experiments.',
      role: 'Editable Role — e.g., Digital Solutions Builder',
      approach:
        'Explain how operational friction was translated into a lightweight browser-based tool or structured workflow script.',
      tools: ['Business Tools Development', 'Workflow Automation Exploration'],
      description:
        'Editable template for documenting practical internal tools that bridge daily business operations and IT workflows.',
      outcome: 'Editable — Add verified usage notes when available.',
      projectUrl: '',
      screenshots: [],
    },
  ],
  journey: {
    visibleWhenEmpty: true,
    entries: [],
  },
};
