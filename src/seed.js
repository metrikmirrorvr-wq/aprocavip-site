// Conteúdo inicial, importado do site original aprocavip.com (dezembro de 2026),
// já com as correções identificadas na revisão (gralha, Portugal 2030, formulários).
const { q, setSetting } = require('./db');
const estatutos = require('./seed-estatutos');

const ASSET = 'https://app.ceodigital.ai/api/public/site-asset/d11a3fd6-a4f6-4ed8-afb6-7afe6d085735/';
const a = (f) => ASSET + f;

function seed() {
  if (q.get('SELECT COUNT(*) AS n FROM pages').n > 0) return false;

  const settings = {
    site_name: 'APROCAVIP',
    site_full_name: 'Associação de Produtores e Comerciantes de Vinho e Azeite de Portugal',
    tagline: 'Promovemos o vinho e o azeite portugueses, em Portugal e no mundo.',
    logo: 'https://app.ceodigital.ai/api/public/tenant-logo/d11a3fd6-a4f6-4ed8-afb6-7afe6d085735/logo_dark-1795448804760.png',
    logo_light: '',
    favicon: '',
    phone: '(+351) 927 051 527',
    phone_note: 'chamada para a rede móvel nacional',
    email: '',
    address: 'Praceta Nossa Senhora da Conceição\n5000-436 Vila Real',
    hours: '',
    map_embed: 'https://www.google.com/maps?q=Praceta+Nossa+Senhora+da+Concei%C3%A7%C3%A3o+5000-436+Vila+Real&output=embed',
    facebook: '', instagram: '', linkedin: '', youtube: '',
    topbar_text: 'Faça-nos uma visita e conheça, pessoalmente, as mais-valias da rede da APROCAVIP!',
    hero_kicker: 'Seja bem-vindo',
    hero_title: 'Juntos levamos o vinho e o azeite de Portugal mais longe',
    hero_text: 'A APROCAVIP é um espaço de participação empresarial que apoia produtores e comerciantes no mercado interno e na internacionalização.',
    hero_image: '',
    president_photo: a('2e4c4584-30aa-4e76-9777-871b4b04f92c.jpg'),
    hero_cta_label: 'Torne-se associado', hero_cta_url: '/formulario/inscricao-socio',
    hero_cta2_label: 'Conheça-nos', hero_cta2_url: '/sobre',
    president_title: 'Mensagem do Presidente',
    president_quote: 'A Associação de Produtores e Comerciantes de Vinho e Azeite de Portugal tem apostado em medidas pensadas e projetadas para a realidade empresarial dos seus associados, executando missões empresariais, desde a visita e participação em feiras à realização de encontros bilaterais entre empresários, quer da associação quer de entidades de relevo nacional e internacional.',
    president_signature: a('807bdf8a-2a26-49a5-b26e-50e0cdc526f3.png'),
    president_signed: 'A Direção',
    why_title: 'Porquê a APROCAVIP?',
    why_subtitle: 'Espaço de participação empresarial',
    why_text: 'A APROCAVIP é um espaço de participação empresarial de Portugal, que tem as competências, o conhecimento, os contactos e os recursos para apoiar o desenvolvimento do seu negócio e colocá-lo em contacto com as oportunidades certas, tanto no mercado interno como internacionalmente.',
    stat1_value: '4.000+', stat1_label: 'gestores na nossa rede',
    stat2_value: '50%', stat2_label: 'de desconto em documentos de exportação',
    stat3_value: '24h', stat3_label: 'para emissão de certificados',
    cta_title: 'Grandes vantagens em ser sócio',
    cta_text: 'Não fique de fora. Junte-se a produtores e comerciantes de todo o país.',
    footer_about: 'Associação sem fins lucrativos que representa e promove produtores e comerciantes de vinho e azeite de Portugal.',
    seo_description: 'APROCAVIP – Associação de Produtores e Comerciantes de Vinho e Azeite de Portugal. Missões empresariais, internacionalização, formação e apoio a candidaturas Portugal 2030.',
    notify_email: '',
    analytics_code: '',
    cookie_text: 'Utilizamos apenas cookies essenciais ao funcionamento do site.',
  };
  for (const [k, v] of Object.entries(settings)) setSetting(k, v);

  // Páginas
  const sobre = `<p>${settings.president_quote}</p>
<p>As iniciativas executadas têm tido repercussão direta na atividade das empresas envolvidas, através da implementação de novas parcerias e na iniciação de novos negócios e/ou no reforço da exportação dos produtos.</p>
<p>Sabemos que não tem sido fácil, pois hoje vivemos um novo tempo, especialmente na economia do país, um tempo de dificuldades, mas também um tempo de grandes oportunidades e desafios. Procuraremos intensificar ainda mais o espírito de união para que juntos possamos fazer mais e melhor.</p>
<p>Assim, vamos intensificar os esforços para ampliar a participação dos nossos associados, pois entendemos que é esse o caminho para nos fortalecermos e proporcionar maiores e melhores benefícios.</p>
<p>Que cada associado colabore para que as nossas ações sejam mais assertivas nos objetivos a que nos propomos.</p>
<p>O nosso maior desafio, junto com os nossos associados e parceiros, será executar um programa que possa atender os interesses de todos os envolvidos e trazer um retorno direto e de curto prazo, especialmente no que se refere à divulgação e venda dos nossos produtos.</p>
<p>Por fim, junto com toda a direção e na certeza da colaboração de todos os nossos associados, acreditamos que podemos contribuir para que a comercialização dos nossos produtos seja cada vez mais um grande exemplo de perseverança e crescimento.</p>
<p><strong>A Direção</strong></p>`;
  const pages = [
    ['Mensagem do Presidente', 'sobre', 'Sobre nós', 'Quem somos e o que nos move.', sobre],
    ['Estatutos', 'estatutos', 'Institucional', 'Estatutos da APROCAVIP — Associação de Produtores e Comerciantes de Vinho e Azeite de Portugal.', estatutos],
    ['Política de Privacidade', 'politica-de-privacidade', 'Legal', '', `<p>A APROCAVIP respeita a sua privacidade e trata os dados pessoais em conformidade com o Regulamento Geral sobre a Proteção de Dados (RGPD).</p>
<h2>Que dados recolhemos</h2><p>Apenas os dados que nos envia através dos formulários do site (por exemplo, nome, email, telemóvel e dados da empresa), para responder ao seu pedido, gerir a sua inscrição como associado ou a sua participação em projetos e eventos.</p>
<h2>Durante quanto tempo</h2><p>Conservamos os dados apenas pelo tempo necessário à finalidade para que foram recolhidos ou pelo prazo exigido por lei.</p>
<h2>Os seus direitos</h2><p>Pode pedir o acesso, a retificação ou a eliminação dos seus dados, bem como opor-se ao seu tratamento, contactando-nos através dos contactos indicados no site. Tem ainda o direito de apresentar reclamação à CNPD.</p>
<h2>Cookies</h2><p>Este site utiliza apenas cookies essenciais ao seu funcionamento.</p>
<p><em>Texto base — rever com a Direção antes de publicar.</em></p>`],
    ['Termos e Condições', 'termos-e-condicoes', 'Legal', '', `<p>Ao utilizar este site aceita os presentes termos. Os conteúdos são disponibilizados a título informativo e podem ser alterados sem aviso prévio. Os textos, imagens e logótipos são propriedade da APROCAVIP ou dos respetivos titulares.</p><p><em>Texto base — rever com a Direção antes de publicar.</em></p>`],
  ];
  for (const [title, slug, kicker, excerpt, content] of pages) {
    q.run('INSERT INTO pages(title,slug,kicker,excerpt,content) VALUES(?,?,?,?,?)', title, slug, kicker, excerpt, content);
  }

  // Categorias de notícias / atividades
  const cats = [
    ['Avisos', 'avisos', 'Avisos e convocatórias da associação.'],
    ['Procedimentos', 'procedimentos', 'Procedimentos de contratação e concursos.'],
    ['Projetos Portugal 2020', 'projetos-2020', 'Projetos cofinanciados pelo Portugal 2020.'],
    ['Projetos Portugal 2030', 'projetos-2030', 'Projetos e candidaturas no âmbito do Portugal 2030.'],
    ['Notícias', 'noticias', 'Atividades, missões empresariais e eventos.'],
  ];
  const catId = {};
  cats.forEach(([n, s, d], i) => { catId[s] = Number(q.run('INSERT INTO categories(name,slug,description,position) VALUES(?,?,?,?)', n, s, d, i).lastInsertRowid); });

  // Formulários (antes dos artigos, para ligar a candidatura ao projeto 2030)
  const base = [
    { name: 'nome', label: 'Nome', type: 'text', required: true },
    { name: 'email', label: 'Email', type: 'email', required: true },
  ];
  const forms = [
    ['Inscrição de Sócio', 'inscricao-socio', 'Preencha os dados abaixo e entraremos em contacto para concluir a sua inscrição. A jóia de inscrição é de 100 €, conforme o artigo 8.º dos Estatutos.', [
      ...base,
      { name: 'telemovel', label: 'Telemóvel', type: 'tel', required: true },
      { name: 'empresa', label: 'Nome da empresa', type: 'text', required: true },
      { name: 'produtos', label: 'Que tipo de produtos vende?', type: 'select', required: true, options: ['Vinho', 'Azeite', 'Vinho e azeite', 'Outros produtos'] },
      { name: 'concelho', label: 'Concelho', type: 'text', required: false },
      { name: 'website', label: 'Website (se aplicável)', type: 'url', required: false },
      { name: 'mensagem', label: 'Mensagem', type: 'textarea', required: false },
    ], 'Obrigado! Recebemos o seu pedido de inscrição e vamos contactá-lo em breve para concluir o processo.', 'Enviar pedido de inscrição'],
    ['Contacto', 'contacto', 'Tem dúvidas? Escreva-nos e respondemos o mais rapidamente possível.', [
      ...base,
      { name: 'telemovel', label: 'Telemóvel', type: 'tel', required: false },
      { name: 'assunto', label: 'Assunto', type: 'text', required: true },
      { name: 'preferencia', label: 'Como prefere ser contactado?', type: 'radio', required: true, options: ['Email', 'Telefone', 'Videoconferência'] },
      { name: 'mensagem', label: 'Mensagem', type: 'textarea', required: false },
    ], 'Obrigado pelo seu contacto. Responderemos com a maior brevidade possível.', 'Enviar mensagem'],
    ['Candidatura ao Portugal 2030', 'candidatura-portugal-2030', 'Candidate o seu negócio ao Portugal 2030 e aproveite os apoios disponíveis. Os documentos podem ser enviados agora ou mais tarde.', [
      ...base,
      { name: 'telemovel', label: 'Telemóvel', type: 'tel', required: true },
      { name: 'empresa', label: 'Nome da empresa', type: 'text', required: true },
      { name: 'objetivo', label: 'O que pretende obter através da sua candidatura ao Portugal 2030?', type: 'textarea', required: true },
      { name: 'cert_ss', label: 'Certidão de não dívida à Segurança Social', type: 'file', required: false },
      { name: 'cert_at', label: 'Certidão de não dívida às Finanças (AT)', type: 'file', required: false },
      { name: 'ies', label: 'IES do último exercício', type: 'file', required: false },
      { name: 'certidao_permanente', label: 'Certidão permanente', type: 'file', required: false },
      { name: 'cert_pme', label: 'Certificado PME', type: 'file', required: false },
      { name: 'mensagem', label: 'Comentários / observações', type: 'textarea', required: false },
    ], 'Obrigado! Recebemos a sua candidatura e entraremos em contacto.', 'Enviar candidatura'],
    ['Prova de Vinhos – Casa de Santa Eufémia', 'prova-de-vinhos', 'Este formulário destina-se à inscrição na prova de vinhos da Casa de Santa Eufémia. Responda a todas as perguntas e aguarde a nossa confirmação.', [
      ...base,
      { name: 'telemovel', label: 'Telemóvel', type: 'tel', required: false },
      { name: 'tipo', label: 'Tipo de entidade', type: 'select', required: true, options: ['Coletiva', 'Individual'] },
      { name: 'empresa', label: 'Nome da empresa', type: 'text', required: true },
    ], 'Inscrição recebida! Aguarde a nossa confirmação por email.', 'Inscrever-me'],
  ];
  const formId = {};
  forms.forEach(([name, slug, intro, fields, ok, btn], i) => {
    formId[slug] = Number(q.run('INSERT INTO forms(name,slug,intro,fields,success_message,submit_label,position) VALUES(?,?,?,?,?,?,?)',
      name, slug, intro, JSON.stringify(fields), ok, btn, i).lastInsertRowid);
  });

  // Artigos
  const posts = [
    ['Convocatória: Eleição dos Órgãos Sociais 2025-2029', 'aviso-convocatoria', 'avisos', 'Eleição dos Órgãos Sociais da Mesa da Assembleia Geral, da Direção e do Conselho Fiscal, para o quadriénio 2025-2029.',
      '<p>Eleição dos Órgãos Sociais da Mesa da Assembleia Geral, da Direção e do Conselho Fiscal, para o quadriénio 2025-2029.</p>', '', [{ label: 'Eleição dos Órgãos Sociais 2025-2029 (PDF)', url: a('458ccd4e-3a97-4aa9-aa37-0f5e8d464070.pdf') }], 'Direção', '2025-01-15', null, 1],
    ['Ficha Técnica do Projeto — Portugal 2030', 'ficha-tecnica-do-projeto-2', 'projetos-2030', 'A APROCAVIP tem vindo a apostar em candidaturas ao Portugal 2030, reforçando o compromisso com a inovação, a capacitação empresarial e o desenvolvimento sustentável do setor.',
      '<p>A APROCAVIP tem vindo a apostar em candidaturas ao Portugal 2030, reforçando o compromisso com a inovação, a capacitação empresarial e o desenvolvimento sustentável do setor vitivinícola e do azeite em Portugal.</p>', a('45225b45-e7d4-4661-aed2-f1a40bbf4b41.png'), [{ label: 'Ficha Técnica APROCAVIP 2030 (PDF)', url: a('6e3f2c93-86c7-487e-90e1-8a8083987ca8.pdf') }], 'Redação', '2025-06-01', 'candidatura-portugal-2030', 1],
    ['Ficha Projeto Move PME 2018-2020', 'ficha-projeto-move-pme-2018-2020', 'projetos-2020', 'Ficha do projeto Move PME 2018-2020.',
      '<p>Ficha do projeto Move PME 2018-2020.</p>', a('ebe7af79-8df6-4ae9-a7cf-2baa0eb71af6.jpg'), [], 'Redação', '2024-01-24', null, 0],
    ['Ficha Técnica do Projeto — Dinamizar', 'ficha-tecnica-do-projeto-dinamizar', 'projetos-2020', 'Projeto DINAMIZAR.',
      '<p>Ficha técnica do projeto DINAMIZAR.</p>', a('cce73e57-e3fa-4e37-94a7-2d1e3aadfc2a.jpg'), [], 'Redação', '2023-01-24', null, 0],
    ['Ficha Técnica do Projeto — Move 2023', 'ficha-tecnica-do-projeto', 'projetos-2020', 'Ficha técnica do projeto Move APROCAVIP 2023.',
      '<p>Ficha técnica do projeto Move APROCAVIP 2023.</p>', a('ec7b2ac5-2e50-4cf4-b967-ae1b7674bb44.jpg'), [], 'Redação', '2023-01-24', null, 0],
    ['Retificação das peças "Concurso Limitado"', 'retificacao-das-pecas-concurso-limitado', 'avisos', 'Retificação das peças do procedimento “Concurso Limitado por Prévia Qualificação para Aquisição de Serviços de Consultoria Formativa no âmbito da tipologia Formação-Ação para PME/APROCAVIP”.',
      `<p><strong>:: AVISO ::</strong></p>
<p>A APROCAVIP - Associação de Produtores e Comerciantes de Vinho e Azeite de Portugal</p>
<p><strong>CONCURSO LIMITADO POR PRÉVIA QUALIFICAÇÃO</strong> “Concurso Limitado por Prévia Qualificação para Aquisição de Serviços de Consultoria Formativa no âmbito da tipologia Formação-Ação para PME /APROCAVIP” — Aviso – Retificação das Peças do Concurso.</p>
<p>Retificação de erros ou omissões das peças do “Concurso Limitado por Prévia Qualificação para Aquisição de Serviços de Consultoria Formativa no âmbito da tipologia Formação-Ação para PME /APROCAVIP”. Nos termos do Artigo 6.º do Programa do Procedimento, a APROCAVIP - Associação de Produtores e Comerciantes de Vinho e Azeite de Portugal, vem por este meio avisar todos os interessados da seguinte retificação efetuada ao Programa do Procedimento: Na alínea a) do n.º 1 do Artigo 9.º (Requisitos mínimos de capacidade técnica), onde se lê “… e em que tenham cumulativamente, tido intervenção em pelo menos 1.050 micro, pequenas e médias empresas (PME’s) …”, deve passar a ler-se “… e em que tenham cumulativamente, tido intervenção em pelo menos 150 micro, pequenas e médias empresas (PME’s) …”, passando a redação daquela alínea a ser a seguinte:</p>
<blockquote>a) Ter prestado serviços enquanto entidade formadora e/ou consultora, no âmbito de contratos para projetos da tipologia de formação-ação para empresários e/ou empresas, cujos termos tenham ocorrido após 1 de janeiro de 2010, e em que tenham cumulativamente, tido intervenção em pelo menos 150 micro, pequenas e médias empresas (PME’s), envolvendo pelo menos 2.100 trabalhadores apoiados em contexto empresarial, e atingido um total de formação e/ou consultoria superior a 4.150 horas, sendo a sua participação, no âmbito destes contratos, individual ou, se incluída num agrupamento, como líder desse agrupamento ou com uma participação igual ou superior a 40%;</blockquote>
<p>Vila Real, 27 de Julho 2021</p>`, a('427a6960-2894-4ede-8e14-9a2d24a1d7cc.jpg'),
      [{ label: 'Retificação das peças do procedimento (PDF)', url: 'https://www.dropbox.com/s/2nwgqahcydtcf43/Retifica%C3%A7%C3%A3o%20das%20pe%C3%A7as%20procedimento.pdf?dl=0' }], 'Manuel Fernandes', '2021-07-27', null, 0],
    ['Prestação de Serviços de Formação e Consultoria', 'prestacao-de-servicos-de-formacao-e-consultoria', 'avisos', 'Concurso Limitado por Prévia Qualificação para Aquisição de Serviços de Consultoria Formativa no âmbito da tipologia Formação-Ação para PME/APROCAVIP.',
      '<p>Concurso Limitado por Prévia Qualificação para Aquisição de Serviços de Consultoria Formativa no âmbito da tipologia Formação-Ação para PME/APROCAVIP.</p>', a('31737bec-9efd-4f6a-b509-26a64a78c016.jpg'), [], 'Manuel Fernandes', '2021-07-25', null, 0],
  ];
  for (const [title, slug, cat, excerpt, content, cover, att, author, date, form, featured] of posts) {
    q.run('INSERT INTO posts(title,slug,category_id,excerpt,content,cover,attachments,author,published_at,form_id,featured) VALUES(?,?,?,?,?,?,?,?,?,?,?)',
      title, slug, catId[cat], excerpt, content, cover, JSON.stringify(att), author, date, form ? formId[form] : null, featured);
  }

  // Banners
  ['9f1d8f45-f170-4267-8adb-e9c98cb987ff.jpg', 'a2a53522-4f21-4361-b838-13df77312685.jpg', 'edb1ac2f-16fe-48a0-b9f4-c8154c36b452.jpg'].forEach((f, i) =>
    q.run('INSERT INTO slides(title,image,position) VALUES(?,?,?)', `Banner ${i + 1}`, a(f), i));

  // Vantagens
  const benefits = [
    ['Apoio internacional', 'Personalizado e com garantia de sucesso nas missões empresariais.', 'Garantimos o retorno do investimento em missões empresariais.', '95a3f544-ef4f-48e0-8623-9d12392a0e53.png'],
    ['Poupança & complementação', 'Poupar e complementar os seus recursos no processo de internacionalização.', 'Aumentamos a eficiência e eficácia da sua prospeção em mercados externos, poupando recursos humanos e financeiros no processo de internacionalização.', '11fee2e0-c0e9-4715-9574-16e475190a25.png'],
    ['Seminários de apresentação', 'Participar gratuitamente em todos os seminários de apresentação de mercados.', 'Organizamos iniciativas distintas com o intuito de prestar um aconselhamento personalizado sobre a entrada em determinados mercados e apresentação do contexto económico, bem como oportunidades de negócio.', 'f2da04cf-e17e-4f86-81d2-1a7c14385b2f.png'],
    ['Financiamento Portugal 2030', 'Aceder a apoio especializado para obter financiamento do Portugal 2030 e do Horizonte Europa.', 'Apoiamos a avaliação da elegibilidade e a preparação de candidaturas ao programa Portugal 2030.', 'f37b3229-d09b-454d-ae39-df123e1bc8fb.png'],
    ['Descontos até 50% na documentação', 'Usufruir de descontos até 50% na emissão de documentos internacionais.', 'Poupamos tempo e dinheiro na emissão de documentos de apoio à exportação (Certificados e Carnet ATA), com descontos até 50% e emissão em 24h.', '76c04eda-a751-4e2e-bd0c-3251abe1830d.png'],
    ['Aumentar a rede de contactos', 'Conhecer potenciais clientes e parceiros.', 'Facilitamos o contacto entre mais de 4.000 gestores de diversos setores através dos eventos e iniciativas que dinamizamos ao longo do ano.', '1982fec4-9155-4a1a-8f0f-1b5e23ee3038.png'],
    ['Eventos exclusivos', 'Dar a conhecer a sua empresa num evento exclusivo.', 'Damos a oportunidade de integrar o calendário de iniciativas da APROCAVIP e divulgar o seu negócio, através da dinamização de workshops dentro da sua área de atividade.', 'c5ae7a1a-aa6f-4ffb-b4de-b290860cd568.png'],
    ['Notoriedade da marca', 'Aumentar a notoriedade da marca através dos nossos canais.', 'Somos um canal privilegiado no B2B e disponibilizamos os nossos meios próprios para divulgar os seus produtos ou serviços.', '53f03c89-b3bb-40da-bb86-98c8e6d2d358.png'],
  ];
  benefits.forEach(([t, s, x, f], i) => q.run('INSERT INTO benefits(title,subtitle,text,icon,position) VALUES(?,?,?,?,?)', t, s, x, a(f), i));

  // Logótipos
  ['5ffb5ec9-229f-4123-b572-62587de1fb5f', '47fc04bb-5795-4abe-b848-46eb410b12e7', '6cefbe2e-ef7e-47c0-80ab-f6d377d2c57b', '3e48da1d-3f11-49ac-9471-d4a6183686f2',
    '922ec713-1657-4e1e-a0e7-2d655f839c60', '506a5bd7-ab89-43d4-a247-2aeac7c1a336', 'e431d9f8-7711-4a94-a59b-186cfe9df8a7', '642a1414-0e9a-4d01-a8d9-4642c2ee6a6d']
    .forEach((f, i) => q.run("INSERT INTO logos(name,image,grp,position) VALUES(?,?,'apoios',?)", `Entidade de apoio ${i + 1}`, a(f + '.png'), i));
  ['87c1f0a0-4c3c-4837-885c-bd5e111b8180', '5ba66ddf-a17a-4eb0-8f0c-075905dd377e', '66b13e1b-3097-4833-80e9-acfcb0456590', '7d4c1d4f-8d27-46f2-b858-76f44a3a751d',
    'a111bd40-736d-4f96-932e-6743572ef5f5', '28c2abff-bfc6-4979-9d16-6f6148ad9c8b', '22c183f0-4b90-4419-95fc-8c74cdf9bef4', '95dabfff-7d5c-43cc-a08e-b98d02ad52c9',
    '838192da-4416-4038-9854-db189b188edc', 'ffb74bb6-3536-4d75-8d18-dad6656efecc', 'cecf75e7-7326-4949-94da-e8f9fb980b1e', '00a0a8db-9cf4-4136-86b1-7433fa15f564',
    '26be925e-8772-4657-9abd-b5177251769a', '2a564efc-68b3-4d0c-94ab-826b44c2ebdd', 'ffda432e-a7ac-425c-a568-8eda7e70a171', '8843084f-bcab-480d-bac4-6ac8d1b818a1',
    '3be73622-f441-460d-9dae-b526b8148323', '1c402636-35c3-4de4-8243-3eb1e38973b7']
    .forEach((f, i) => q.run("INSERT INTO logos(name,image,grp,position) VALUES(?,?,'associados',?)", `Associado ${i + 1}`, a(f + '.png'), i));

  // Órgãos sociais (quadriénio 2025-2029)
  const M = a('6627b137-49bb-4811-b090-622fa6e4b143.png');
  const F = a('5f952185-4913-438e-ac1a-c0f9e9d70850.png');
  const organs = [
    ['Assembleia Geral', [['Domingos José Monteiro Madeira Pinto', 'Presidente', M], ['Maria Teresa Silva', 'Secretária', M], ['António Manuel Pires', 'Vogal', M]]],
    ['Direção', [['Manuel Macedo Fernandes', 'Presidente', M], ['Carlos Alberto Neves', 'Vice-Presidente', M], ['Fernando Jorge Santos', 'Tesoureiro', M], ['Micaela Teresa da Cunha Fonseca', 'Vogal', F], ['Maria Lucia Morais e Carvalho Macedo', 'Vogal', F]]],
    ['Conselho Fiscal', [['João Gouveia Ferreira', 'Presidente', M], ['Vitor Hugo Cruz da Silva', 'Vogal', M], ['José Pedro da Cruz Montalvo Amaral Figueiredo', 'Suplente', M]]],
  ];
  organs.forEach(([name, people], i) => {
    const oid = q.run('INSERT INTO organs(name,description,position) VALUES(?,?,?)', name, 'Quadriénio 2025-2029', i).lastInsertRowid;
    people.forEach(([n, r], j) => q.run('INSERT INTO members(organ_id,name,role,photo,position) VALUES(?,?,?,?,?)', oid, n, r, '', j));
  });

  // Menu
  const menu = (label, url, parent, pos, loc = 'principal') => Number(q.run('INSERT INTO menu_items(label,url,parent_id,position,location) VALUES(?,?,?,?,?)', label, url, parent, pos, loc).lastInsertRowid);
  const sobreId = menu('Sobre', '/sobre', null, 0);
  menu('Mensagem do Presidente', '/sobre', sobreId, 0);
  menu('Órgãos Sociais', '/orgaos-sociais', sobreId, 1);
  menu('Estatutos', '/estatutos', sobreId, 2);
  const atId = menu('Atividades', '/noticias', null, 1);
  menu('Todas as notícias', '/noticias', atId, 0);
  menu('Avisos', '/noticias/categoria/avisos', atId, 1);
  menu('Procedimentos', '/noticias/categoria/procedimentos', atId, 2);
  menu('Prova de Vinhos', '/formulario/prova-de-vinhos', atId, 3);
  const pId = menu('Projetos', '/noticias/categoria/projetos-2030', null, 2);
  menu('Portugal 2030', '/noticias/categoria/projetos-2030', pId, 0);
  menu('Portugal 2020', '/noticias/categoria/projetos-2020', pId, 1);
  menu('Candidatura Portugal 2030', '/formulario/candidatura-portugal-2030', pId, 2);
  menu('Contactos', '/contactos', null, 3);
  menu('Órgãos Sociais', '/orgaos-sociais', null, 0, 'rodape');
  menu('Estatutos', '/estatutos', null, 1, 'rodape');
  menu('Política de Privacidade', '/politica-de-privacidade', null, 2, 'rodape');
  menu('Termos e Condições', '/termos-e-condicoes', null, 3, 'rodape');
  return true;
}

// Imagens do site new.aprocavip.iclient.app (copiadas para o servidor pelo botão do painel)
const IC = 'https://new.aprocavip.iclient.app/platform-images/cms/';
const IMG = {
  heroOlive: IC + 'inicio/imagem-4/8b688be7-a10b-477c-9650-317e0eb9f7af.jpg?p=medium&w=1894&h=1084&fm=jpg&fill=transparent&s=87a8cb177ad774889006f6e441f6a6b7',
  heroWine: IC + 'inicio/imagem-2-2/8cb083f2-7ba3-4fca-ab82-c2ad339f7a85.jpg?p=medium&w=1894&h=1084&fm=jpg&fill=transparent&s=4cb8a265c859ae6aacaa9cf833b7581d',
  heroGrove: IC + 'inicio/imagem-3-1/c9c8ab1b-85bb-4fff-b397-91883f5e43cb.jpg?p=medium&w=1894&h=1084&fm=jpg&fill=transparent&s=83b1a8bb16db80e41d94f444eb676841',
  grapes: IC + 'inicio/imagem-1-1/34b1edd8-ab0a-4710-9d66-52e41c9d1e64.jpg?p=medium&w=950&h=490&fm=jpg&fill=transparent&s=1f2bb8c5c2a3386412bbd1ca2708be88',
  oilBottle: IC + 'inicio/imagem-2-1/9ccc9e75-dbbc-4a7b-a767-1300cae6a82a.jpg?p=medium&w=950&h=490&fm=jpg&fill=transparent&s=23327aca1caeb61d15a06b76bcebc6d4',
  oilJar: IC + 'inicio/imagem-5/00891d76-79b9-4df9-b5a6-00479e4d8c57.jpg?p=medium&w=300&h=245&fm=jpg&fill=transparent&s=81a4d0b63b0388021511f909a96aeed5',
  logo: IC + 'header/logotipo/a7d898e9-1a3f-4cf5-a6bb-c6a0426acaf9.png?p=medium&w=235&h=80&fm=png&fill=transparent&s=2be0000bc9f1f570dd1de55da268a359',
  logoWhite: IC + 'footer/logotipo-1/3fab7524-88cc-415e-ac8a-c168c8e772a1.png?p=medium&w=133&h=45&fm=png&fill=transparent&s=2e1ab980a315f67f19b8757fd385459f',
  funding: IC + 'footer/apoios/af8fb739-c794-44c8-836f-3a9890c2c37b.jpg?p=medium&w=600&h=70&fm=png&fill=transparent&s=1faf7d8e9a447b84cac41eec15f83a1c',
};

// Ajustes a bases de dados criadas por versões anteriores
function migrate() {
  const { getSettings } = require('./db');
  migrateImages();
  migrateV3();
  migrateV4();
  migrateV5();
  migrateV6();
  const st = getSettings();
  const portrait = a('2e4c4584-30aa-4e76-9777-871b4b04f92c.jpg');
  if (st.president_photo === undefined) {
    setSetting('president_photo', st.hero_image === portrait ? portrait : '');
    if (st.hero_image === portrait) setSetting('hero_image', '');
  }
}

function migrateImages() {
  const { getSettings } = require('./db');
  const st = getSettings();
  if (st._v2_images) return;
  const def = (k, v) => { if (!st[k]) setSetting(k, v); };
  if (!st.logo || st.logo.includes('ceodigital.ai/api/public/tenant-logo')) setSetting('logo', IMG.logo);
  def('logo_light', IMG.logoWhite);
  def('why_image', IMG.grapes);
  def('page_head_image', IMG.heroOlive);
  def('funding_image', IMG.funding);
  def('cta_image', IMG.oilBottle);
  def('feat1_title', 'Programa Dinamizar PME');
  def('feat1_text', 'Tem uma PME e seria bem-vindo apoio para a empresa vencer? Veja como se candidatar.');
  def('feat1_label', 'Saiba mais'); def('feat1_url', '/formulario/candidatura-portugal-2030'); def('feat1_image', IMG.grapes);
  def('feat2_title', 'O que pode usufruir');
  def('feat2_text', 'A APROCAVIP tem apostado em medidas pensadas e projetadas para a realidade empresarial dos seus associados.');
  def('feat2_label', 'Conheça todas as vantagens'); def('feat2_url', '/#vantagens'); def('feat2_image', IMG.oilJar);
  def('facebook', 'https://www.facebook.com/aprocavip');
  def('instagram', 'https://www.instagram.com/aprocavip/');
  def('youtube', 'https://www.youtube.com/channel/UCCC03jvNCGDzDu7I--VWE6Q');
  def('complaints_url', 'https://www.livroreclamacoes.pt/Inicio/');
  if (!q.get("SELECT id FROM slides WHERE place='topo'")) {
    [['Vinho', IMG.heroWine], ['Olival', IMG.heroGrove], ['Oliveira', IMG.heroOlive]].forEach(([t, img], i) =>
      q.run("INSERT INTO slides(title,image,place,position,active) VALUES(?,?,'topo',?,1)", t, img, i));
  }
  if (!q.get("SELECT id FROM menu_items WHERE url LIKE '%livroreclamacoes%'")) {
    q.run("INSERT INTO menu_items(label,url,location,position,new_tab) VALUES('Livro de Reclamações','https://www.livroreclamacoes.pt/Inicio/','rodape',9,1)");
  }
  setSetting('_v2_images', '1');
}
function migrateV3() {
  const { getSettings } = require('./db');
  const st = getSettings();
  if (st._v3) return;
  if (st.feat1_image === IMG.grapes) setSetting('feat1_image', IMG.heroGrove);
  setSetting('_v3', '1');
}
// Nova morada (pedido do Manuel, 14/12/2026)
function migrateV4() {
  const { getSettings } = require('./db');
  if (getSettings()._v4) return;
  setSetting('address', 'Praceta Nossa Senhora da Conceição\n5000-436 Vila Real');
  setSetting('map_embed', 'https://www.google.com/maps?q=Praceta+Nossa+Senhora+da+Concei%C3%A7%C3%A3o+5000-436+Vila+Real&output=embed');
  setSetting('_v4', '1');
}
function migrateV5() {
  const { getSettings } = require('./db');
  const st = getSettings();
  if (st._v5) return;
  if (st.header_show_name === undefined) setSetting('header_show_name', '1');
  if (st.header_subtitle === undefined) setSetting('header_subtitle', 'Associação de Produtores e\nComerciantes de Vinho e Azeite');
  setSetting('_v5', '1');
}

function migrateV6() {
  const { getSettings } = require('./db');
  const st = getSettings();
  if (st._v6) return;
  const def = {
    assistant_enabled: '1',
    assistant_title: 'Assistente APROCAVIP',
    assistant_subtitle: 'Sócios, vantagens, notícias e contactos',
    assistant_button: 'Perguntar',
    assistant_welcome: 'Olá! Pergunte o que precisar sobre a APROCAVIP: como ser sócio, vantagens, formação, projetos ou contactos.',
    assistant_suggestions: 'Como me torno sócio?\nQuais são as vantagens de ser sócio?\nQuem faz parte da direção?\nOnde fica a sede e qual é o contacto?',
    assistant_note: 'Respostas automáticas com a informação do site. Confirme os detalhes com a associação.',
  };
  for (const [k, v] of Object.entries(def)) if (st[k] === undefined) setSetting(k, v);
  setSetting('_v6', '1');
}

module.exports = { seed, migrate };
