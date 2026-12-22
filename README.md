# Site da Dra. Sandra Hretzko

Site de harmonização orofacial da Dra. Sandra Hretzko (CRO/PR 12411), em Pinhais, PR.

## Tecnologias

Next.js (App Router), React, TypeScript, Tailwind CSS, Three.js (anatomia 3D), Framer Motion e GSAP.

## Como rodar

Requer Node.js 20.9 ou mais recente.

```bash
npm install
npm run dev      # desenvolvimento, em http://localhost:3000
npm run build    # versão de produção
npm start        # serve a versão de produção
```

A cada push na branch `main`, a Vercel publica o site.

## Onde editar o conteúdo

| O que | Arquivo |
| --- | --- |
| Contato, endereço, horário e links de mapa | `lib/site.ts` |
| Procedimentos: perguntas, respostas e fotos | `lib/procedimentos.ts` |
| Protocolos 30+, 40+ e 50+ | `lib/protocolos.ts` |
| Antes e depois | `lib/cases.ts` |
| Artigos do blog | `lib/posts.ts` |
| Dúvidas frequentes | `components/Faq.tsx` |
| Aviso de privacidade | `app/privacidade/page.tsx` |

## Pastas

- `app/`: páginas
- `components/`: seções e componentes (`anatomy/` é o modelo 3D)
- `lib/`: conteúdo e funções de apoio
- `public/`: imagens, modelos 3D e identidade visual

## Créditos e licença

Os modelos anatômicos e as ilustrações derivadas são adaptados de [Z-Anatomy](https://www.z-anatomy.com) e
BodyParts3D © DBCLS, sob [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br).
Detalhes em `public/3d/LEIA-ME.txt`.

As fotos, os textos e a identidade visual da clínica não são cobertos por essa licença.

Desenvolvido por [Jozzi Creative Lab](https://jozzicreative.com.br).
