import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { guidedPrompts } from "@/data/gudiedPrompts";
 
export default function GuidedPromptAccordin() {
  return (
    <Accordion type="single" collapsible defaultValue="item-1">
      <AccordionItem value="item-1">
        <AccordionTrigger>Guided Prompts</AccordionTrigger>
        <AccordionContent>
          <div className="max-h-[120px] overflow-y-auto rounded-md border border-border">
            <ul className="divide-y divide-border">
              {guidedPrompts.map((prompt, i) => (
                <li
                  key={i}
                  className="p-3 text-sm hover:bg-muted/40 transition-colors duration-200"
                >
                  {prompt}
                </li>
              ))}
            </ul>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
