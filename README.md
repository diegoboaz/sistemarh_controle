# Sistema RH Controle

Aplicação web de controle de RH feita com Next.js, TypeScript e Postgres (Drizzle ORM).

## Páginas

- Dashboard
- Recrutamento
- Preditivo
- Integrações
- Arquitetura

## API

Rotas em `src/app/api`: collaborators, vacancies, dashboard, export, pipeline e health.

## Como rodar

```bash
npm install
export DATABASE_URL="postgresql://usuario:senha@host/banco"
npm run dev
```

A variável `DATABASE_URL` aponta para o banco Postgres. Nunca salve essa string no repositório.

## Autor

Diego Boaz
