import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function TabsDemo() {
  return (
    <Tabs defaultValue="sujet" className="max-w-md">
      <TabsList>
        <TabsTrigger value="sujet">Sujet</TabsTrigger>
        <TabsTrigger value="defis">Défis</TabsTrigger>
        <TabsTrigger value="rendu">Rendu</TabsTrigger>
      </TabsList>
      <TabsContent value="sujet">
        <Card>
          <CardHeader>
            <CardTitle>Le sujet national</CardTitle>
            <CardDescription>Annoncé en début de soirée, à traiter toute la nuit.</CardDescription>
          </CardHeader>
        </Card>
      </TabsContent>
      <TabsContent value="defis">
        <Card>
          <CardContent>Les défis choisis par l'équipe.</CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="rendu">
        <Card>
          <CardContent>Dépôt final au petit matin.</CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
