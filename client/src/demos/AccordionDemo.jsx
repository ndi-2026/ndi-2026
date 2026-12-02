import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export default function AccordionDemo() {
  return (
    <Accordion type="single" collapsible className="max-w-md">
      <AccordionItem value="1">
        <AccordionTrigger>C'est quoi la Nuit de l'Info ?</AccordionTrigger>
        <AccordionContent>Un défi national : une nuit pour coder un projet autour d'un sujet imposé.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="2">
        <AccordionTrigger>Combien de temps ?</AccordionTrigger>
        <AccordionContent>Du coucher au lever du soleil.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="3">
        <AccordionTrigger>Et si je n'ai jamais codé ?</AccordionTrigger>
        <AccordionContent>Pas grave : une formation est prévue en début de soirée.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
