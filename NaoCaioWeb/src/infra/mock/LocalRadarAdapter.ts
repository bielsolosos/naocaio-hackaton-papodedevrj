import type { RadarRepository } from '../../domain/radar/RadarRepository';
import type { RadarTopic } from '../../domain/radar/types';

export class LocalRadarAdapter implements RadarRepository {
  listTrendingTopics(): RadarTopic[] {
    return [
      {
        id: 'rad-1',
        title: 'Golpe do novo número no WhatsApp com foto clonada continua em alta',
        source: 'Polícia Civil / Alertas Públicos (Snapshot Curado)',
        publishedAt: '16/12/2026',
        sourceStatus: 'CURATED_FALLBACK',
        detectedTriggers: ['FOTO_CLONADA', 'VINCULO_EMOCIONAL', 'URGENCIA'],
        summary:
          'Criminosos copiam fotos públicas de perfil e pedem transferências Pix urgentes para contas de terceiros.',
      },
      {
        id: 'rad-2',
        title: 'Clonagem de mensageiros via código 2FA por SMS em falsas confirmações',
        source: 'CERT.br / NIC.br (Snapshot Curado)',
        publishedAt: '15/12/2026',
        sourceStatus: 'CURATED_FALLBACK',
        detectedTriggers: ['ROUBO_2FA', 'AUTORIDADE', 'URGENCIA'],
        summary:
          'Golpistas simulam clínicas, bancos ou sorteios e pedem o código de 6 dígitos enviado por SMS.',
      },
      {
        id: 'rad-3',
        title: 'Falsa taxa de entrega dos Correios por SMS cresce nas compras de fim de ano',
        source: 'Agência Brasil · RSS Público (Snapshot Curado)',
        publishedAt: '14/12/2026',
        sourceStatus: 'CURATED_FALLBACK',
        detectedTriggers: ['URGENCIA', 'AUTORIDADE'],
        summary:
          'Links falsos imitam páginas oficiais de rastreio para cobrar taxas inexistentes via Pix.',
      },
    ];
  }
}

export const localRadarRepository = new LocalRadarAdapter();
