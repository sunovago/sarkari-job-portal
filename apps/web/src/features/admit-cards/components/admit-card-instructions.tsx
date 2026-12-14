import { AlertCircle, CheckSquare } from "lucide-react";
import type { AdmitCardDetail } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AdmitCardInstructionsProps {
  admitCard: AdmitCardDetail;
  dict: Dictionary;
}

export function AdmitCardInstructions({ admitCard, dict }: AdmitCardInstructionsProps) {
  const hasChecklist = admitCard.printedDetailsChecklist.length > 0;
  const hasInstructions = admitCard.instructions.length > 0;

  if (!hasChecklist && !hasInstructions) {
    return null;
  }

  return (
    <div className="space-y-6">
      {hasChecklist ? (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-primary" aria-hidden="true" />
              <CardTitle>{dict.admitCardsModule.detail.printedDetailsTitle}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
              {admitCard.printedDetailsChecklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}

      {hasInstructions ? (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-primary" aria-hidden="true" />
              <CardTitle>{dict.admitCardsModule.detail.instructionsTitle}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
              {admitCard.instructions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
