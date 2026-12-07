// Gera o painel de equipe a partir dos painéis provisionáveis de telemetria.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const original = JSON.parse(readFileSync(join(dir, 'dashboards/iotrace.json'), 'utf8'));
const clone = value => structuredClone(value);
const originalPanels = Object.fromEntries(original.panels.map(panel => [panel.id, panel]));
const panels = [];

for (const slot of [1, 2]) {
  const x = (slot - 1) * 12;
  const sourceId = slot * 10 + 1;
  const context = clone(originalPanels[1]);
  context.id = sourceId;
  context.title = `Carro ${slot} · \${veiculo${slot}:text}`;
  context.gridPos = { x, y: 0, w: 12, h: 4 };
  context.targets[0].query = context.targets[0].query.replaceAll('${veiculo:doublequote}', `\${veiculo${slot}:doublequote}`);
  const positions = { veiculo_id: [0, 0, 25, 50], cliente_id: [0, 55, 25, 40], VOLTA: [28, 0, 15, 35], volta: [28, 35, 15, 55], conexao: [46, 0, 54, 45], coleta_em: [46, 48, 54, 45] };
  context.options.root.elements = context.options.root.elements.filter(element => Object.hasOwn(positions, element.name)).map(element => {
    const [left, top, width, height] = positions[element.name];
    return { ...element, placement: { left, top, right: 100 - left - width, bottom: 100 - top - height } };
  });
  panels.push(context);

  for (const [originalId, offset, title, y, h] of [[2, 2, 'Condição do carro', 4, 14], [3, 3, 'Motor e arrefecimento', 18, 7]]) {
    const panel = clone(originalPanels[originalId]);
    panel.id = slot * 10 + offset;
    panel.title = `${title} · carro ${slot}`;
    panel.gridPos = { x, y, w: 12, h };
    panel.targets[0].panelId = sourceId;
    if (originalId === 3) {
      // Quatro elementos por indicador: título, valor, estado e faixa.
      const rows = [[4, 15], [22, 28], [55, 15], [75, 15]];
      panel.options.root.elements = panel.options.root.elements.map((element, index) => {
        const column = Math.floor(index / 4);
        const [top, height] = rows[index % 4];
        const left = 2 + column * 33;
        return { ...element, placement: { left, top, right: 100 - left - 30, bottom: 100 - top - height } };
      });
    }
    panels.push(panel);
  }
}

const variables = original.templating.list.filter(variable => ['datasource', 'bucket', 'cliente'].includes(variable.name)).map(clone);
const vehicle = original.templating.list.find(variable => variable.name === 'veiculo');
for (const slot of [1, 2]) {
  const variable = clone(vehicle);
  variable.name = `veiculo${slot}`;
  variable.label = `Carro ${slot}`;
  variable.current = { text: slot === 1 ? 'CAR_001' : 'CAR_002', value: slot === 1 ? 'CAR_001' : 'CAR_002' };
  variables.push(variable);
}

const dashboard = { ...clone(original), uid: 'iotrace-equipe', title: 'IoTrace | Análise da equipe', description: 'Comparação da última coleta de dois veículos do mesmo cliente. Dados reais do InfluxDB; sem sinal após 10 segundos.', tags: ['iotrace', 'telemetria', 'equipe'], version: 1, links: [{ title: 'Telemetria em tempo real', type: 'link', url: 'iotrace-telemetria', targetBlank: false }], templating: { list: variables }, panels };
writeFileSync(join(dir, 'dashboards/iotrace-equipe.json'), JSON.stringify(dashboard, null, 2) + '\n');
console.log(`Gerado grafana/dashboards/iotrace-equipe.json · ${panels.length} painéis`);
