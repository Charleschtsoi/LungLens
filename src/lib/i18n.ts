import { CONDITION_DESCRIPTIONS } from "@/lib/constants";
import type { FindingLabel, PneumoniaNoticeKind } from "@/types";
import type { Locale } from "@/store/useLocaleStore";
import { dictEn } from "@/locales/en";
import { dictHant } from "@/locales/zh-Hant";
import { dictHans } from "@/locales/zh-Hans";

type Dict = Record<string, string>;

export const I18N: Record<Locale, Dict> = {
  en: dictEn,
  "zh-Hant": dictHant,
  "zh-Hans": dictHans,
};

export function t(locale: Locale, key: string, fallback?: string): string {
  return I18N[locale][key] ?? I18N.en[key] ?? fallback ?? key;
}

export const CONDITION_NAMES: Record<Locale, Record<FindingLabel, string>> = {
  en: {
    Pneumonia: "Pneumonia",
    "Lung Opacity": "Lung opacity",
    "COVID-19": "COVID-19",
  },
  "zh-Hant": {
    Pneumonia: "肺炎",
    "Lung Opacity": "肺部陰影／opacity",
    "COVID-19": "COVID-19",
  },
  "zh-Hans": {
    Pneumonia: "肺炎",
    "Lung Opacity": "肺部阴影／opacity",
    "COVID-19": "COVID-19",
  },
};

export function conditionName(locale: Locale, label: FindingLabel): string {
  return CONDITION_NAMES[locale]?.[label] ?? CONDITION_NAMES.en[label] ?? label.replace(/_/g, " ");
}

export const CONDITION_DESC: Record<
  Locale,
  Record<FindingLabel, string>
> = {
  en: CONDITION_DESCRIPTIONS,
  "zh-Hant": {
    Pneumonia:
      "肺炎表示肺部氣囊可能因感染而發炎，並可能積聚液體或膿。AI 顯示與此相符的模式。醫生會結合發燒、咳嗽等症狀解讀。",
    "Lung Opacity":
      "肺部陰影（opacity）是廣義描述，指 X 光上某區域比正常肺部更實或較霧狀，可能與積液、感染或組織變化有關，需臨床對照。",
    "COVID-19":
      "模型偵測到常與 COVID-19 病毒性肺炎相關的模式（例如雙側陰影）。此為教育性提示，確診需 PCR 或抗原檢測。",
  },
  "zh-Hans": {
    Pneumonia:
      "肺炎表示肺部气囊可能因感染而发炎，并可能积聚液体或脓。AI 显示与此相符的模式。医生会结合发烧、咳嗽等症状解读。",
    "Lung Opacity":
      "肺部阴影（opacity）是广义描述，指 X 光上某区域比正常肺部更实或较雾状，可能与积液、感染或组织变化有关，需临床对照。",
    "COVID-19":
      "模型检测到常与 COVID-19 病毒性肺炎相关的模式（例如双侧阴影）。此为教育性提示，确诊需 PCR 或抗原检测。",
  },
};

export function aiNoticeRowHeadline(
  locale: Locale,
  label: FindingLabel,
  noticeKind: PneumoniaNoticeKind,
): string {
  if (noticeKind === "pneumonia_bacterial") {
    return t(locale, "results.notice.pneumoniaBacterialTitle", "Pneumonia (bacterial pattern)");
  }
  if (noticeKind === "pneumonia_viral") {
    return t(locale, "results.notice.pneumoniaViralTitle", "Pneumonia (viral pattern)");
  }
  return conditionName(locale, label);
}

export function aiNoticeRowBody(
  locale: Locale,
  label: FindingLabel,
  noticeKind: PneumoniaNoticeKind,
): string {
  if (noticeKind === "pneumonia_bacterial") {
    return t(locale, "results.notice.pneumoniaBacterialBody", CONDITION_DESC.en.Pneumonia);
  }
  if (noticeKind === "pneumonia_viral") {
    return t(locale, "results.notice.pneumoniaViralBody", CONDITION_DESC.en.Pneumonia);
  }
  return CONDITION_DESC[locale]?.[label] ?? CONDITION_DESC.en[label] ?? label;
}

