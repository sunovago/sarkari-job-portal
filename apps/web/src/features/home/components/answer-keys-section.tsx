import { KeyRound } from "lucide-react";
import type { AnswerKeySummary } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { EmptyState } from "@/components/shared/status-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { AnswerKeyCard } from "@/features/home/components/answer-key-card";

interface AnswerKeysSectionProps {
  answerKeys: AnswerKeySummary[];
  dict: Dictionary;
}

export function AnswerKeysSection({ answerKeys, dict }: AnswerKeysSectionProps) {
  return (
    <section
      id="answer-keys"
      aria-labelledby="answer-keys-heading"
      className="space-y-4 scroll-mt-20"
    >
      <SectionHeading
        id="answer-keys-heading"
        title={dict.answerKeys.sectionTitle}
        description={dict.answerKeys.sectionDescription}
        icon={<KeyRound className="h-5 w-5" aria-hidden="true" />}
      />

      {answerKeys.length === 0 ? (
        <EmptyState
          title={dict.answerKeys.emptyTitle}
          description={dict.answerKeys.emptyDescription}
          icon={<KeyRound className="h-5 w-5" aria-hidden="true" />}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {answerKeys.map((item) => (
            <AnswerKeyCard key={item.id} answerKey={item} dict={dict} />
          ))}
        </div>
      )}
    </section>
  );
}
