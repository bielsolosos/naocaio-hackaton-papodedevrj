import type { Campaign } from '../../domain/campaign/types';

export const localCampaigns: Campaign[] = [{
  visibility: 'PUBLIC',
  slug: 'codigos-em-familia',
  title: 'Códigos em Família',
  description: 'Um percurso curto para praticar em família como conversar sobre mensagens suspeitas, pedidos urgentes e códigos de confirmação.',
  audience: 'Pais, responsáveis e famílias que querem praticar juntos.',
  organizerName: 'NãoCaio',
  organizerFictional: true,
  estimatedMinutes: 10,
  episodeSlugs: ['sexta-feira-no-zap'],
  sources: [
    { title: 'Cartilha de Segurança para Internet', organization: 'CERT.br', url: 'https://cartilha.cert.br/' },
    { title: 'Segurança no Pix', organization: 'Banco Central do Brasil', url: 'https://www.bcb.gov.br/estabilidadefinanceira/segurancapix' },
  ],
  learningGoals: ['Conversar em família antes de agir diante de pedidos urgentes.', 'Praticar como conferir mensagens e proteger códigos de confirmação.', 'Reconhecer canais oficiais para pedir ajuda.'],
  published: true,
  reviewed: false,
}];
