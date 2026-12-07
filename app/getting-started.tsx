"use client";
import { useLocale } from "./i18n";
import { Timeline } from "./ui";
export function GettingStarted() {
  const { t } = useLocale();
  return <section className="getting-started" aria-labelledby="start-title">
    <p className="kicker">{t("startKicker")}</p><h2 id="start-title">{t("startTitle")}</h2>
    <Timeline steps={[{ title: t("start1"), description: t("start1Body") }, { title: t("start2"), description: t("start2Body") }, { title: t("start3"), description: t("start3Body") }]} />
    <p className="network-note">{t("testnet")}</p>
  </section>;
}
