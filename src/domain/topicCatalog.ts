export interface TopicMindLeaf {
  id: string;
  label: string;
  overlap?: string;
}

export interface TopicMindBranch {
  id: string;
  label: string;
  overlap?: string;
  children: TopicMindLeaf[];
}

export interface TopicMindRoot {
  id: string;
  label: string;
  branches: TopicMindBranch[];
}

export const topicMindCatalog: TopicMindRoot[] = [
  {
    id: "education",
    label: "教育",
    branches: [
      {
        id: "family-education",
        label: "家庭教育",
        overlap: "文化",
        children: [
          { id: "value-cultivation", label: "价值观培养", overlap: "文化-文化教育" },
          { id: "parental-company", label: "亲子陪伴" }
        ]
      },
      {
        id: "school-education",
        label: "学校教育",
        children: [
          { id: "teaching-resources", label: "教学资源" },
          { id: "teacher-quality", label: "教师质量" }
        ]
      },
      {
        id: "learning-quality",
        label: "学习品质",
        children: [
          { id: "problem-solving", label: "解决问题能力", overlap: "工作-工作能力" },
          { id: "teamwork", label: "团队协作能力", overlap: "工作-团队管理" },
          { id: "self-discipline", label: "自律能力" }
        ]
      },
      {
        id: "child-education",
        label: "儿童教育",
        overlap: "不同人群",
        children: [
          { id: "early-enlightenment", label: "早期启蒙" },
          { id: "mental-development", label: "心理发展", overlap: "民生-健康保障" }
        ]
      }
    ]
  },
  {
    id: "work",
    label: "工作",
    branches: [
      {
        id: "work-ability",
        label: "工作能力",
        children: [
          { id: "work-problem-solving", label: "解决问题能力", overlap: "教育-学习品质" },
          { id: "communication", label: "沟通能力" }
        ]
      },
      {
        id: "work-mode",
        label: "工作方式",
        children: [
          { id: "remote-work", label: "线上办公", overlap: "民生-生活质量" },
          { id: "office-work", label: "办公地点" },
          { id: "flexible-work", label: "灵活办公" }
        ]
      },
      {
        id: "team-management",
        label: "团队管理",
        children: [
          { id: "work-teamwork", label: "团队协作能力", overlap: "教育-学习品质" },
          { id: "leadership", label: "领导力" }
        ]
      }
    ]
  },
  {
    id: "civil-life",
    label: "民生",
    branches: [
      {
        id: "healthcare",
        label: "健康保障",
        children: [
          { id: "mental-health", label: "心理发展", overlap: "教育-儿童教育" },
          { id: "preventive-healthcare", label: "预防医疗" }
        ]
      },
      {
        id: "public-service",
        label: "公共服务",
        children: [
          { id: "public-transport", label: "公共交通" },
          { id: "housing-pressure", label: "住房压力" }
        ]
      }
    ]
  },
  {
    id: "culture",
    label: "文化",
    branches: [
      {
        id: "cultural-education",
        label: "文化教育",
        children: [
          { id: "tradition-awareness", label: "传统认同" },
          { id: "cultural-diversity", label: "文化多元" }
        ]
      }
    ]
  },
  {
    id: "environment",
    label: "环境",
    branches: [
      {
        id: "green-living",
        label: "绿色生活",
        children: [
          { id: "resource-saving", label: "资源节约" },
          { id: "pollution-control", label: "污染治理" }
        ]
      }
    ]
  },
  {
    id: "media",
    label: "媒体",
    branches: [
      {
        id: "information-quality",
        label: "信息质量",
        children: [
          { id: "media-literacy", label: "媒介素养" },
          { id: "misinformation", label: "虚假信息" }
        ]
      }
    ]
  },
  {
    id: "advertising",
    label: "广告",
    branches: [
      {
        id: "consumer-impact",
        label: "消费影响",
        children: [
          { id: "children-consumption", label: "儿童消费", overlap: "不同人群-儿童发展" },
          { id: "brand-trust", label: "品牌信任" }
        ]
      }
    ]
  },
  {
    id: "groups",
    label: "不同人群",
    branches: [
      {
        id: "children-development",
        label: "儿童发展",
        children: [
          { id: "youth-pressure", label: "成长压力", overlap: "教育-儿童教育" },
          { id: "elderly-care", label: "老年照护", overlap: "民生-健康保障" }
        ]
      }
    ]
  },
  {
    id: "art",
    label: "艺术",
    branches: [
      {
        id: "art-education",
        label: "艺术教育",
        children: [
          { id: "creativity", label: "创造力" },
          { id: "aesthetic-literacy", label: "审美能力" }
        ]
      }
    ]
  },
  {
    id: "crime",
    label: "犯罪",
    branches: [
      {
        id: "crime-prevention",
        label: "犯罪预防",
        children: [
          { id: "youth-crime", label: "青少年犯罪", overlap: "不同人群-儿童发展" },
          { id: "community-safety", label: "社区安全" }
        ]
      }
    ]
  },
  {
    id: "government",
    label: "政府",
    branches: [
      {
        id: "public-policy",
        label: "公共政策",
        children: [
          { id: "resource-allocation", label: "资源分配", overlap: "民生-公共服务" },
          { id: "regulation", label: "监管责任" }
        ]
      }
    ]
  }
];

export function findRootTopic(rootId: string) {
  return topicMindCatalog.find((topic) => topic.id === rootId) ?? topicMindCatalog[0];
}
