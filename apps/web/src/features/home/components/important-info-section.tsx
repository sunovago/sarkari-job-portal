import { Bell, FileText, Info, Megaphone } from "lucide-react";
import type { ImportantNoticeSummary } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";

interface ImportantInfoSectionProps {
  notices: ImportantNoticeSummary[];
  dict: Dictionary;
}

export function ImportantInfoSection({ notices, dict }: ImportantInfoSectionProps) {
  const blocks = [
    {
      key: "exam_update" as const,
      title: dict.importantInfo.blocks.examUpdates,
      icon: Bell,
    },
    {
      key: "recruitment_notice" as const,
      title: dict.importantInfo.blocks.recruitmentNotices,
      icon: FileText,
    },
    {
      key: "announcement" as const,
      title: dict.importantInfo.blocks.announcements,
      icon: Megaphone,
    },
    {
      key: "official_info" as const,
      title: dict.importantInfo.blocks.officialInfo,
      icon: Info,
    },
  ];

  return (
    <section
      id="important-info"
      aria-labelledby="important-info-heading"
      className="space-y-4 scroll-mt-20"
    >
      <SectionHeading
        id="important-info-heading"
        title={dict.importantInfo.sectionTitle}
        description={dict.importantInfo.sectionDescription}
        icon={<Info className="h-5 w-5" aria-hidden="true" />}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {blocks.map(({ key, title, icon: Icon }) => {
          const items = notices.filter((n) => n.category === key);
          return (
            <Card key={key}>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                  <CardTitle className="text-base">{title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {items.length === 0 ? (
                  <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {dict.importantInfo.emptyTitle}
                  </p>
                ) : (
                  <ul className="space-y-2 text-sm">
                    {items.map((item) => (
                      <li key={item.id}>{item.title}</li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
