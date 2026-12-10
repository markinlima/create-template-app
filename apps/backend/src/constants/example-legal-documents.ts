import type { LegalKind } from "@shared/routes/models";

export interface ExampleLegalDocument {
	kind: LegalKind;
	title: string;
	content: string;
}

// EXAMPLE: placeholder texts so the pages and the acceptance flow have something to show. A lawyer must write the real ones, and the
// real ones are published through the legal document routes, not kept in the code.
export const exampleLegalDocuments: ExampleLegalDocument[] = [
	{
		kind: "terms",
		title: "Termos de Uso",
		content: `# Termos de Uso

FIXME: texto de exemplo, não tem validade jurídica. Substitua pelo texto redigido por um advogado.

## 1. Aceite

Ao criar uma conta ou usar o serviço, você declara que leu e aceita estes Termos de Uso e a Política de Privacidade.

## 2. Alterações destes termos

FIXME: cláusula de exemplo, ajuste o prazo e o texto com o seu advogado.

- Podemos alterar estes termos. Quando a mudança for relevante, avisaremos por e-mail e dentro do aplicativo com pelo menos 15 dias de antecedência da data em que ela passa a valer.
- Você será convidado a aceitar a nova versão. Continuar usando o serviço depois da data em que ela passa a valer significa que você a aceitou.
- Se você não concordar com a nova versão, pare de usar o serviço e desative a sua conta quando quiser, sem custo.

## 3. Encerramento da conta

Você pode desativar a sua conta a qualquer momento. Depois de desativada, ela é mantida por um período e só então é apagada em definitivo.
`,
	},
	{
		kind: "privacy",
		title: "Política de Privacidade",
		content: `# Política de Privacidade

FIXME: texto de exemplo, não tem validade jurídica. Substitua pelo texto redigido por um advogado.

## 1. Quais dados coletamos

FIXME: liste os dados reais, a finalidade, a base legal e com quem são compartilhados.

## 2. Seus direitos

Você pode pedir acesso, correção e exclusão dos seus dados, conforme a Lei Geral de Proteção de Dados (LGPD).

## 3. Alterações desta política

Avisaremos sobre mudanças relevantes por e-mail e dentro do aplicativo, com antecedência, e pediremos o seu aceite da nova versão.
`,
	},
];
