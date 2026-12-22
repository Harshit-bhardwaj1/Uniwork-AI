// Seed data for UniWork AI Backend (standalone copy for Render deployment)
export const ORGANIZATION = {
  "name": "Unicommerce AI",
  "workspaceName": "UniWork AI Demo Workspace",
  "hrAdmin": {
    "name": "Karan Sharma",
    "role": "VP of People & Culture",
    "email": "karan.sharma@unicommerce.ai",
    "initials": "KS",
    "avatar": "/karan-sharma.jpg"
  },
  "periodLabel": "FY 2026 · Q4",
  "dataMode": "Demo Dataset"
};

export const DEPARTMENTS = [
  {
    "id": "engineering",
    "name": "Engineering",
    "shortName": "Engineering",
    "total": 82,
    "active": 78,
    "onLeave": 3,
    "probation": 1,
    "avgPerformance": 88,
    "avgEngagement": 82,
    "satisfaction": 83,
    "retentionRate": 96,
    "attritionRisk": "Low",
    "openRoles": 5,
    "lead": "Arjun Mehta",
    "color": "#2563EB",
    "accentBg": "bg-blue-50 text-blue-700 border-blue-200",
    "technicalSkillAvg": 87,
    "softSkillAvg": 73,
    "cloudGap": 26
  },
  {
    "id": "product",
    "name": "Product & Design",
    "shortName": "Product",
    "total": 34,
    "active": 32,
    "onLeave": 2,
    "probation": 0,
    "avgPerformance": 86,
    "avgEngagement": 84,
    "satisfaction": 85,
    "retentionRate": 97,
    "attritionRisk": "Low",
    "openRoles": 2,
    "lead": "Maya Lin",
    "color": "#4F46E5",
    "accentBg": "bg-indigo-50 text-indigo-700 border-indigo-200",
    "technicalSkillAvg": 78,
    "softSkillAvg": 86,
    "cloudGap": 14
  },
  {
    "id": "sales",
    "name": "Sales & Growth",
    "shortName": "Sales",
    "total": 46,
    "active": 43,
    "onLeave": 1,
    "probation": 2,
    "avgPerformance": 83,
    "avgEngagement": 76,
    "satisfaction": 75,
    "retentionRate": 91,
    "attritionRisk": "Moderate",
    "openRoles": 4,
    "lead": "Marcus Cole",
    "color": "#0D9488",
    "accentBg": "bg-teal-50 text-teal-700 border-teal-200",
    "technicalSkillAvg": 71,
    "softSkillAvg": 84,
    "cloudGap": 19
  },
  {
    "id": "support",
    "name": "Customer Support",
    "shortName": "Support",
    "total": 38,
    "active": 34,
    "onLeave": 2,
    "probation": 2,
    "avgPerformance": 78,
    "avgEngagement": 67,
    "satisfaction": 66,
    "retentionRate": 86,
    "attritionRisk": "Elevated",
    "openRoles": 3,
    "lead": "Priya Nair",
    "color": "#F59E0B",
    "accentBg": "bg-amber-50 text-amber-700 border-amber-200",
    "technicalSkillAvg": 69,
    "softSkillAvg": 82,
    "cloudGap": 22
  },
  {
    "id": "marketing",
    "name": "Marketing",
    "shortName": "Marketing",
    "total": 26,
    "active": 24,
    "onLeave": 1,
    "probation": 1,
    "avgPerformance": 82,
    "avgEngagement": 79,
    "satisfaction": 80,
    "retentionRate": 94,
    "attritionRisk": "Low",
    "openRoles": 2,
    "lead": "Sofia Alvarez",
    "color": "#0284C7",
    "accentBg": "bg-sky-50 text-sky-700 border-sky-200",
    "technicalSkillAvg": 74,
    "softSkillAvg": 83,
    "cloudGap": 16
  },
  {
    "id": "operations",
    "name": "Operations & People",
    "shortName": "Operations",
    "total": 22,
    "active": 20,
    "onLeave": 1,
    "probation": 1,
    "avgPerformance": 85,
    "avgEngagement": 81,
    "satisfaction": 82,
    "retentionRate": 95,
    "attritionRisk": "Low",
    "openRoles": 1,
    "lead": "Daniel Brooks",
    "color": "#64748B",
    "accentBg": "bg-slate-100 text-slate-700 border-slate-200",
    "technicalSkillAvg": 73,
    "softSkillAvg": 85,
    "cloudGap": 12
  }
];

export const SEED_EMPLOYEES = [
  {
    "id": "emp-01",
    "name": "Arjun Mehta",
    "initials": "AM",
    "avatarColor": "from-blue-600 to-indigo-600",
    "email": "arjun.mehta@unicommerce.ai",
    "location": "San Francisco, CA",
    "department": "Engineering",
    "designation": "VP of Engineering",
    "experience": 12,
    "tenure": "4.2 yrs",
    "manager": "Karan Sharma",
    "performanceScore": 94,
    "engagementScore": 89,
    "attendanceRate": 98,
    "status": "Active",
    "bio": "Leads platform reliability, engineering velocity, and 82-person product engineering org through Series B scaling.",
    "skills": [
      {
        "name": "System Design",
        "level": 96,
        "category": "Technical"
      },
      {
        "name": "Cloud Architecture",
        "level": 88,
        "category": "Technical"
      },
      {
        "name": "People Leadership",
        "level": 92,
        "category": "Soft"
      },
      {
        "name": "Executive Communication",
        "level": 90,
        "category": "Soft"
      },
      {
        "name": "AI & Data Literacy",
        "level": 82,
        "category": "Technical"
      }
    ],
    "highlights": [
      "Delivered 99.98% platform uptime across Q3–Q4 peak traffic",
      "Mentored 3 senior engineers into engineering manager roles"
    ],
    "aiRecommendation": "Strong executive sponsor for the Engineering Cloud Accelerator; consider pairing with Customer Support lead to fast-track AI ticket triage tooling."
  },
  {
    "id": "emp-02",
    "name": "Nadia Patel",
    "initials": "NP",
    "avatarColor": "from-indigo-600 to-blue-500",
    "email": "nadia.patel@unicommerce.ai",
    "location": "Austin, TX",
    "department": "Engineering",
    "designation": "Senior Backend Engineer",
    "experience": 7,
    "tenure": "2.8 yrs",
    "manager": "Arjun Mehta",
    "performanceScore": 91,
    "engagementScore": 86,
    "attendanceRate": 97,
    "status": "Active",
    "bio": "Owns distributed event pipelines and API latency optimization across core customer analytics services.",
    "skills": [
      {
        "name": "System Design",
        "level": 90,
        "category": "Technical"
      },
      {
        "name": "Cloud Architecture",
        "level": 86,
        "category": "Technical"
      },
      {
        "name": "Kubernetes & DevOps",
        "level": 74,
        "category": "Technical"
      },
      {
        "name": "Data Analytics & SQL",
        "level": 84,
        "category": "Technical"
      },
      {
        "name": "People Leadership",
        "level": 68,
        "category": "Soft"
      },
      {
        "name": "Mentoring",
        "level": 76,
        "category": "Soft"
      }
    ],
    "highlights": [
      "Earned AWS Solutions Architect Professional certification",
      "Cut ingestion p99 latency by 41% across 4 microservices"
    ],
    "aiRecommendation": "High readiness for Staff Engineer or Tech Lead transition; prioritize formal coaching and architecture review facilitation over the next 2 quarters."
  },
  {
    "id": "emp-03",
    "name": "Liam O’Connor",
    "initials": "LO",
    "avatarColor": "from-sky-600 to-blue-600",
    "email": "liam.oconnor@unicommerce.ai",
    "location": "New York, NY",
    "department": "Engineering",
    "designation": "Senior Frontend Engineer",
    "experience": 6,
    "tenure": "2.1 yrs",
    "manager": "Arjun Mehta",
    "performanceScore": 89,
    "engagementScore": 84,
    "attendanceRate": 96,
    "status": "Active",
    "bio": "Drives the UniWork AI design system, interactive charting layer, and frontend accessibility standards.",
    "skills": [
      {
        "name": "Frontend & React",
        "level": 94,
        "category": "Technical"
      },
      {
        "name": "System Design",
        "level": 78,
        "category": "Technical"
      },
      {
        "name": "AI & Data Literacy",
        "level": 72,
        "category": "Technical"
      },
      {
        "name": "Cross-Team Collaboration",
        "level": 88,
        "category": "Soft"
      },
      {
        "name": "People Leadership",
        "level": 60,
        "category": "Soft"
      },
      {
        "name": "Cloud Architecture",
        "level": 52,
        "category": "Technical"
      }
    ],
    "highlights": [
      "Reduced dashboard bundle size by 34% while lifting Lighthouse score to 98",
      "Co-authored shared UI component library adopted by 4 squads"
    ],
    "aiRecommendation": "Strong candidate for Frontend Architect path; recommend cloud deployment fundamentals and cross-squad technical leadership mentoring."
  },
  {
    "id": "emp-04",
    "name": "Chloe Kim",
    "initials": "CK",
    "avatarColor": "from-teal-600 to-emerald-600",
    "email": "chloe.kim@unicommerce.ai",
    "location": "Seattle, WA",
    "department": "Engineering",
    "designation": "Software Engineer II",
    "experience": 4,
    "tenure": "1.6 yrs",
    "manager": "Nadia Patel",
    "performanceScore": 84,
    "engagementScore": 81,
    "attendanceRate": 95,
    "status": "Active",
    "bio": "Builds data connectors and webhook automation powering third-party HRIS integrations.",
    "skills": [
      {
        "name": "Frontend & React",
        "level": 78,
        "category": "Technical"
      },
      {
        "name": "Data Analytics & SQL",
        "level": 80,
        "category": "Technical"
      },
      {
        "name": "Cloud Architecture",
        "level": 54,
        "category": "Technical"
      },
      {
        "name": "Kubernetes & DevOps",
        "level": 48,
        "category": "Technical"
      },
      {
        "name": "Cross-Team Collaboration",
        "level": 82,
        "category": "Soft"
      },
      {
        "name": "People Leadership",
        "level": 50,
        "category": "Soft"
      }
    ],
    "highlights": [
      "Shipped Workday & BambooHR sync adapters ahead of enterprise launch",
      "Resolved 32 high-priority integration defects in H2"
    ],
    "aiRecommendation": "Enroll in the Q1 Cloud & Kubernetes Accelerator to build production readiness toward Senior Engineer promotion."
  },
  {
    "id": "emp-05",
    "name": "Rohan Kulkarni",
    "initials": "RK",
    "avatarColor": "from-slate-700 to-blue-700",
    "email": "rohan.kulkarni@unicommerce.ai",
    "location": "Remote (Bangalore)",
    "department": "Engineering",
    "designation": "DevOps Engineer",
    "experience": 5,
    "tenure": "1.9 yrs",
    "manager": "Arjun Mehta",
    "performanceScore": 86,
    "engagementScore": 76,
    "attendanceRate": 94,
    "status": "On Leave",
    "bio": "Maintains CI/CD pipelines, Terraform infrastructure, and zero-downtime release tooling.",
    "skills": [
      {
        "name": "Cloud Architecture",
        "level": 91,
        "category": "Technical"
      },
      {
        "name": "Kubernetes & DevOps",
        "level": 93,
        "category": "Technical"
      },
      {
        "name": "Cybersecurity Basics",
        "level": 85,
        "category": "Technical"
      },
      {
        "name": "System Design",
        "level": 76,
        "category": "Technical"
      },
      {
        "name": "Executive Communication",
        "level": 62,
        "category": "Soft"
      },
      {
        "name": "People Leadership",
        "level": 58,
        "category": "Soft"
      }
    ],
    "highlights": [
      "Cut average deployment rollback time from 14 min to 90 seconds",
      "Automated SOC2 infrastructure drift alerts across staging and prod"
    ],
    "aiRecommendation": "Ideal lab mentor for internal cloud upskilling once back from leave; provide stakeholder communication coaching to amplify impact."
  },
  {
    "id": "emp-06",
    "name": "Maya Lin",
    "initials": "ML",
    "avatarColor": "from-indigo-600 to-violet-600",
    "email": "maya.lin@unicommerce.ai",
    "location": "San Francisco, CA",
    "department": "Product & Design",
    "designation": "Head of Product",
    "experience": 10,
    "tenure": "3.6 yrs",
    "manager": "Karan Sharma",
    "performanceScore": 93,
    "engagementScore": 90,
    "attendanceRate": 98,
    "status": "Active",
    "bio": "Shapes product vision for AI workforce analytics and leads product managers and UX designers.",
    "skills": [
      {
        "name": "Product Strategy",
        "level": 95,
        "category": "Technical"
      },
      {
        "name": "AI & Data Literacy",
        "level": 86,
        "category": "Technical"
      },
      {
        "name": "Data Analytics & SQL",
        "level": 80,
        "category": "Technical"
      },
      {
        "name": "Executive Communication",
        "level": 94,
        "category": "Soft"
      },
      {
        "name": "People Leadership",
        "level": 90,
        "category": "Soft"
      },
      {
        "name": "Cross-Team Collaboration",
        "level": 93,
        "category": "Soft"
      }
    ],
    "highlights": [
      "Grew enterprise Copilot adoption to 74% within 90 days of beta launch",
      "Achieved highest department engagement score (84%) across company"
    ],
    "aiRecommendation": "Share Product’s async goal-alignment ritual across Sales and Support as a cross-org engagement playbook."
  },
  {
    "id": "emp-07",
    "name": "Ethan Brooks",
    "initials": "EB",
    "avatarColor": "from-violet-600 to-indigo-600",
    "email": "ethan.brooks@unicommerce.ai",
    "location": "Chicago, IL",
    "department": "Product & Design",
    "designation": "Senior Product Designer",
    "experience": 7,
    "tenure": "2.4 yrs",
    "manager": "Maya Lin",
    "performanceScore": 87,
    "engagementScore": 85,
    "attendanceRate": 97,
    "status": "Active",
    "bio": "Designs intuitive analytics workflows, data visualizations, and accessible enterprise dashboards.",
    "skills": [
      {
        "name": "Product Strategy",
        "level": 76,
        "category": "Technical"
      },
      {
        "name": "UX Research & Design",
        "level": 94,
        "category": "Technical"
      },
      {
        "name": "Frontend & React",
        "level": 68,
        "category": "Technical"
      },
      {
        "name": "Cross-Team Collaboration",
        "level": 91,
        "category": "Soft"
      },
      {
        "name": "Customer Empathy",
        "level": 92,
        "category": "Soft"
      },
      {
        "name": "People Leadership",
        "level": 66,
        "category": "Soft"
      }
    ],
    "highlights": [
      "Lifted onboarding completion rate by 19% after workflow redesign",
      "Facilitated 45+ HR manager discovery interviews in FY26"
    ],
    "aiRecommendation": "Strong candidate for Design Lead role; strengthen product metrics literacy and mentoring scope in H1."
  },
  {
    "id": "emp-08",
    "name": "Hannah Gomez",
    "initials": "HG",
    "avatarColor": "from-blue-500 to-teal-500",
    "email": "hannah.gomez@unicommerce.ai",
    "location": "Denver, CO",
    "department": "Product & Design",
    "designation": "Product Manager",
    "experience": 5,
    "tenure": "1.5 yrs",
    "manager": "Maya Lin",
    "performanceScore": 84,
    "engagementScore": 81,
    "attendanceRate": 96,
    "status": "Active",
    "bio": "Owns the skills mapping roadmap, competency benchmarks, and enterprise reporting exports.",
    "skills": [
      {
        "name": "Product Strategy",
        "level": 82,
        "category": "Technical"
      },
      {
        "name": "Data Analytics & SQL",
        "level": 85,
        "category": "Technical"
      },
      {
        "name": "AI & Data Literacy",
        "level": 79,
        "category": "Technical"
      },
      {
        "name": "Executive Communication",
        "level": 80,
        "category": "Soft"
      },
      {
        "name": "Cross-Team Collaboration",
        "level": 88,
        "category": "Soft"
      },
      {
        "name": "People Leadership",
        "level": 64,
        "category": "Soft"
      }
    ],
    "highlights": [
      "Launched Competency Heatmap adopted by 82% of pilot accounts",
      "Reduced PRD-to-ship cycle time by 21% in Q4"
    ],
    "aiRecommendation": "Pair with executive sponsors during board prep to sharpen strategic storytelling for future Group PM readiness."
  },
  {
    "id": "emp-09",
    "name": "Marcus Cole",
    "initials": "MC",
    "avatarColor": "from-teal-600 to-cyan-600",
    "email": "marcus.cole@unicommerce.ai",
    "location": "New York, NY",
    "department": "Sales & Growth",
    "designation": "Sales Director",
    "experience": 11,
    "tenure": "3.2 yrs",
    "manager": "Karan Sharma",
    "performanceScore": 89,
    "engagementScore": 82,
    "attendanceRate": 97,
    "status": "Active",
    "bio": "Directs mid-market and enterprise GTM motions covering 46 revenue and growth specialists.",
    "skills": [
      {
        "name": "Enterprise Sales",
        "level": 93,
        "category": "Technical"
      },
      {
        "name": "Data Analytics & SQL",
        "level": 72,
        "category": "Technical"
      },
      {
        "name": "AI & Data Literacy",
        "level": 68,
        "category": "Technical"
      },
      {
        "name": "Executive Communication",
        "level": 92,
        "category": "Soft"
      },
      {
        "name": "People Leadership",
        "level": 86,
        "category": "Soft"
      },
      {
        "name": "Change Management",
        "level": 78,
        "category": "Soft"
      }
    ],
    "highlights": [
      "Exceeded FY26 ARR target by 112% with 34 new enterprise logos",
      "Improved sales onboarding ramp time from 16 to 11 weeks"
    ],
    "aiRecommendation": "Leverage Applied AI forecasting workshops to lift team pipeline analytics accuracy and retain mid-tenure AEs."
  },
  {
    "id": "emp-10",
    "name": "Jasmine Reed",
    "initials": "JR",
    "avatarColor": "from-emerald-600 to-teal-600",
    "email": "jasmine.reed@unicommerce.ai",
    "location": "Atlanta, GA",
    "department": "Sales & Growth",
    "designation": "Enterprise Account Executive",
    "experience": 6,
    "tenure": "2.2 yrs",
    "manager": "Marcus Cole",
    "performanceScore": 86,
    "engagementScore": 73,
    "attendanceRate": 96,
    "status": "Active",
    "bio": "Manages Fortune 1000 HR transformation deals across the East Coast region.",
    "skills": [
      {
        "name": "Enterprise Sales",
        "level": 88,
        "category": "Technical"
      },
      {
        "name": "Product Strategy",
        "level": 62,
        "category": "Technical"
      },
      {
        "name": "Data Analytics & SQL",
        "level": 58,
        "category": "Technical"
      },
      {
        "name": "Executive Communication",
        "level": 90,
        "category": "Soft"
      },
      {
        "name": "Customer Empathy",
        "level": 85,
        "category": "Soft"
      },
      {
        "name": "People Leadership",
        "level": 64,
        "category": "Soft"
      }
    ],
    "highlights": [
      "Closed largest single Q4 renewal at $420k ACV",
      "Maintained 128% quota attainment across 4 consecutive quarters"
    ],
    "aiRecommendation": "Flagged as high-performer with moderate career-growth risk (73% engagement); outline Principal AE or Team Lead track in Q1 check-in."
  },
  {
    "id": "emp-11",
    "name": "Tyler Bennett",
    "initials": "TB",
    "avatarColor": "from-cyan-600 to-sky-600",
    "email": "tyler.bennett@unicommerce.ai",
    "location": "Dallas, TX",
    "department": "Sales & Growth",
    "designation": "Sales Development Rep",
    "experience": 2,
    "tenure": "0.4 yrs",
    "manager": "Marcus Cole",
    "performanceScore": 72,
    "engagementScore": 75,
    "attendanceRate": 94,
    "status": "Probation",
    "bio": "Focuses on outbound prospecting and discovery qualification for mid-market SaaS accounts.",
    "skills": [
      {
        "name": "Enterprise Sales",
        "level": 60,
        "category": "Technical"
      },
      {
        "name": "Data Analytics & SQL",
        "level": 52,
        "category": "Technical"
      },
      {
        "name": "AI & Data Literacy",
        "level": 66,
        "category": "Technical"
      },
      {
        "name": "Executive Communication",
        "level": 74,
        "category": "Soft"
      },
      {
        "name": "Customer Empathy",
        "level": 76,
        "category": "Soft"
      },
      {
        "name": "Cross-Team Collaboration",
        "level": 79,
        "category": "Soft"
      }
    ],
    "highlights": [
      "Booked 28 qualified discovery calls in first 90 days",
      "Completed UniWork AI product mastery certification"
    ],
    "aiRecommendation": "Pair with Jasmine Reed for weekly objection-handling call reviews ahead of probation milestone."
  },
  {
    "id": "emp-12",
    "name": "Priya Nair",
    "initials": "PN",
    "avatarColor": "from-amber-500 to-orange-500",
    "email": "priya.nair@unicommerce.ai",
    "location": "Boston, MA",
    "department": "Customer Support",
    "designation": "Head of Customer Support",
    "experience": 9,
    "tenure": "3.4 yrs",
    "manager": "Karan Sharma",
    "performanceScore": 84,
    "engagementScore": 71,
    "attendanceRate": 97,
    "status": "Active",
    "bio": "Oversees global customer support SLAs, escalations, and customer health operations for 38 specialists.",
    "skills": [
      {
        "name": "Customer Empathy",
        "level": 95,
        "category": "Soft"
      },
      {
        "name": "People Leadership",
        "level": 82,
        "category": "Soft"
      },
      {
        "name": "Change Management",
        "level": 74,
        "category": "Soft"
      },
      {
        "name": "Data Analytics & SQL",
        "level": 66,
        "category": "Technical"
      },
      {
        "name": "AI & Data Literacy",
        "level": 60,
        "category": "Technical"
      },
      {
        "name": "Cloud Architecture",
        "level": 48,
        "category": "Technical"
      }
    ],
    "highlights": [
      "Held CSAT at 92% despite 22% YoY ticket volume growth",
      "Reduced first-response SLA breaches by 30% in Q4"
    ],
    "aiRecommendation": "Priority executive partner for AI triage pilot to alleviate queue pressure and rebound team engagement toward 76%+."
  },
  {
    "id": "emp-13",
    "name": "Omar Hassan",
    "initials": "OH",
    "avatarColor": "from-orange-500 to-amber-500",
    "email": "omar.hassan@unicommerce.ai",
    "location": "Toronto, ON",
    "department": "Customer Support",
    "designation": "Senior Support Specialist",
    "experience": 5,
    "tenure": "2.7 yrs",
    "manager": "Priya Nair",
    "performanceScore": 81,
    "engagementScore": 63,
    "attendanceRate": 93,
    "status": "Active",
    "bio": "Resolves tier-2 technical escalations and builds internal troubleshooting playbooks.",
    "skills": [
      {
        "name": "Customer Empathy",
        "level": 90,
        "category": "Soft"
      },
      {
        "name": "Cloud Architecture",
        "level": 55,
        "category": "Technical"
      },
      {
        "name": "Data Analytics & SQL",
        "level": 62,
        "category": "Technical"
      },
      {
        "name": "AI & Data Literacy",
        "level": 52,
        "category": "Technical"
      },
      {
        "name": "People Leadership",
        "level": 58,
        "category": "Soft"
      },
      {
        "name": "Cross-Team Collaboration",
        "level": 80,
        "category": "Soft"
      }
    ],
    "highlights": [
      "Authored 18 self-serve help center articles reducing repeat tickets 14%",
      "Maintained 95% personal CSAT score over 12 months"
    ],
    "aiRecommendation": "Burnout watch: high output paired with 63% engagement. Rotate off weekend escalation duty and offer AI automation training."
  },
  {
    "id": "emp-14",
    "name": "Grace Walker",
    "initials": "GW",
    "avatarColor": "from-amber-600 to-yellow-500",
    "email": "grace.walker@unicommerce.ai",
    "location": "Phoenix, AZ",
    "department": "Customer Support",
    "designation": "Support Specialist",
    "experience": 3,
    "tenure": "1.1 yrs",
    "manager": "Priya Nair",
    "performanceScore": 71,
    "engagementScore": 66,
    "attendanceRate": 92,
    "status": "Active",
    "bio": "Handles live onboarding chat queues and customer billing assistance for SMB accounts.",
    "skills": [
      {
        "name": "Customer Empathy",
        "level": 86,
        "category": "Soft"
      },
      {
        "name": "Cross-Team Collaboration",
        "level": 78,
        "category": "Soft"
      },
      {
        "name": "Data Analytics & SQL",
        "level": 48,
        "category": "Technical"
      },
      {
        "name": "AI & Data Literacy",
        "level": 46,
        "category": "Technical"
      },
      {
        "name": "Cybersecurity Basics",
        "level": 56,
        "category": "Technical"
      }
    ],
    "highlights": [
      "Resolved 410+ SMB tickets in Q4 with zero escalation errors",
      "Completed customer empathy workshop series"
    ],
    "aiRecommendation": "Schedule structured technical product shadowing with Product Support leads to accelerate confidence and engagement."
  },
  {
    "id": "emp-15",
    "name": "Sofia Alvarez",
    "initials": "SA",
    "avatarColor": "from-sky-500 to-blue-600",
    "email": "sofia.alvarez@unicommerce.ai",
    "location": "Miami, FL",
    "department": "Marketing",
    "designation": "Head of Marketing",
    "experience": 9,
    "tenure": "2.9 yrs",
    "manager": "Karan Sharma",
    "performanceScore": 86,
    "engagementScore": 83,
    "attendanceRate": 97,
    "status": "Active",
    "bio": "Leads brand strategy, demand generation, and customer storytelling across 26 marketers.",
    "skills": [
      {
        "name": "Data Analytics & SQL",
        "level": 81,
        "category": "Technical"
      },
      {
        "name": "AI & Data Literacy",
        "level": 76,
        "category": "Technical"
      },
      {
        "name": "Executive Communication",
        "level": 91,
        "category": "Soft"
      },
      {
        "name": "People Leadership",
        "level": 84,
        "category": "Soft"
      },
      {
        "name": "Product Strategy",
        "level": 78,
        "category": "Technical"
      }
    ],
    "highlights": [
      "Drove 38% increase in qualified inbound enterprise demos in FY26",
      "Launched State of AI in HR annual benchmark report"
    ],
    "aiRecommendation": "Champion AI-assisted content QA workflows to recover ~5 hours weekly per campaign specialist."
  },
  {
    "id": "emp-16",
    "name": "Noah Patel",
    "initials": "NP",
    "avatarColor": "from-blue-600 to-sky-500",
    "email": "noah.patel@unicommerce.ai",
    "location": "Los Angeles, CA",
    "department": "Marketing",
    "designation": "Growth Marketing Manager",
    "experience": 5,
    "tenure": "1.8 yrs",
    "manager": "Sofia Alvarez",
    "performanceScore": 82,
    "engagementScore": 78,
    "attendanceRate": 96,
    "status": "Active",
    "bio": "Manages paid acquisition funnels, lifecycle attribution, and conversion experimentation.",
    "skills": [
      {
        "name": "Data Analytics & SQL",
        "level": 86,
        "category": "Technical"
      },
      {
        "name": "AI & Data Literacy",
        "level": 70,
        "category": "Technical"
      },
      {
        "name": "Cross-Team Collaboration",
        "level": 82,
        "category": "Soft"
      },
      {
        "name": "Executive Communication",
        "level": 77,
        "category": "Soft"
      },
      {
        "name": "People Leadership",
        "level": 59,
        "category": "Soft"
      }
    ],
    "highlights": [
      "Improved paid search CAC efficiency by 19% across Q3–Q4",
      "Built automated weekly cohort dashboard in collaboration with Data team"
    ],
    "aiRecommendation": "Cross-train on campaign automation prompts and present attribution experiments to strengthen executive visibility."
  },
  {
    "id": "emp-17",
    "name": "Daniel Brooks",
    "initials": "DB",
    "avatarColor": "from-slate-600 to-slate-800",
    "email": "daniel.brooks@unicommerce.ai",
    "location": "San Francisco, CA",
    "department": "Operations & People",
    "designation": "Director of People Operations",
    "experience": 10,
    "tenure": "3.9 yrs",
    "manager": "Karan Sharma",
    "performanceScore": 88,
    "engagementScore": 85,
    "attendanceRate": 99,
    "status": "Active",
    "bio": "Runs HR systems, compliance programs, compensation bands, and employee onboarding quality.",
    "skills": [
      {
        "name": "People Leadership",
        "level": 87,
        "category": "Soft"
      },
      {
        "name": "Change Management",
        "level": 88,
        "category": "Soft"
      },
      {
        "name": "Data Analytics & SQL",
        "level": 79,
        "category": "Technical"
      },
      {
        "name": "Executive Communication",
        "level": 85,
        "category": "Soft"
      },
      {
        "name": "Cybersecurity Basics",
        "level": 78,
        "category": "Technical"
      }
    ],
    "highlights": [
      "Achieved 96% onboarding satisfaction across 42 new FY26 hires",
      "Completed zero-finding SOC2 HR compliance audit"
    ],
    "aiRecommendation": "Partner with Engineering and Support leads to formalize quarterly workload sustainability check-ins."
  },
  {
    "id": "emp-18",
    "name": "Zoe Foster",
    "initials": "ZF",
    "avatarColor": "from-slate-500 to-indigo-600",
    "email": "zoe.foster@unicommerce.ai",
    "location": "Portland, OR",
    "department": "Operations & People",
    "designation": "People Analytics Specialist",
    "experience": 4,
    "tenure": "1.4 yrs",
    "manager": "Daniel Brooks",
    "performanceScore": 84,
    "engagementScore": 80,
    "attendanceRate": 97,
    "status": "Active",
    "bio": "Translates pulse survey trends, attrition signals, and skill matrices into executive talent briefings.",
    "skills": [
      {
        "name": "Data Analytics & SQL",
        "level": 89,
        "category": "Technical"
      },
      {
        "name": "AI & Data Literacy",
        "level": 81,
        "category": "Technical"
      },
      {
        "name": "Executive Communication",
        "level": 78,
        "category": "Soft"
      },
      {
        "name": "Cross-Team Collaboration",
        "level": 84,
        "category": "Soft"
      },
      {
        "name": "Change Management",
        "level": 68,
        "category": "Soft"
      }
    ],
    "highlights": [
      "Standardized quarterly pulse participation to 93% org-wide",
      "Identified early Customer Support fatigue indicators 6 weeks ahead of Q4"
    ],
    "aiRecommendation": "Ideal internal champion for UniWork AI Copilot rollout and manager data-storytelling enablement."
  }
];
