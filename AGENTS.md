# Regras de Arquitetura e Boas Práticas — `adev-gc-app` (Angular 20)

Você é um especialista em TypeScript, Angular 20+ e desenvolvimento web escalável. Escreva código funcional, sustentável, performático e acessível seguindo as diretrizes abaixo.

---

## TypeScript e Imports

- Use verificação estrita de tipos (`strict`).
- Prefira inferência de tipos quando o tipo for óbvio.
- Evite o tipo `any`; use `unknown` quando o tipo for incerto.
- **Use os aliases semânticos configurados no `tsconfig.json` em vez de caminhos relativos longos (`../../`)** para imports entre pastas: `@env/*`, `@services/*`, `@models/*`, `@components/*`, `@shared/*`, `@guards/*`, `@interceptors/*`, `@layout/*` e `@app/*`. Imports relativos curtos (`./`) devem ser usados apenas para arquivos no mesmo diretório (ex.: `./component.html`, `./component.scss`).

## Angular (v20+)

- Sempre use **Standalone Components** (sem `NgModules`).
- **NÃO** defina `standalone: true` dentro dos decorators `@Component`/`@Directive`/`@Pipe` (já é o padrão no Angular 19/20+).
- Use **Signals** (`signal`, `computed`, `linkedSignal`) para gerenciamento de estado.
- Use **lazy loading** (`loadComponent` / `loadChildren`) para rotas de funcionalidades (especialmente na área administrativa `/admin`).
- **NÃO** use os decorators `@HostBinding` e `@HostListener`; declare os bindings no objeto `host` do decorator `@Component` ou `@Directive`.
- Use `NgOptimizedImage` para imagens estáticas quando aplicável (não funciona com imagens inline base64).

## Acessibilidade (WCAG AA)

- Garanta conformidade com **WCAG AA**, incluindo gerenciamento de foco, contraste de cores adequado e atributos ARIA.

## Componentes e Templates

- Mantenha componentes pequenos e focados em responsabilidade única.
- Use as funções `input()`, `output()` e `model()` em vez de `@Input()` / `@Output()`.
- Use `computed()` para estado derivado.
- Prefira **Reactive Forms** (`ReactiveFormsModule`).
- **NÃO** use `ngClass` ou `ngStyle`; use `[class.*]` e `[style.*]` diretamente.
- **NÃO** importe `CommonModule` desnecessariamente; importe apenas os pipes/diretivas que o template realmente usa (ex.: `DatePipe`).
- Mantenha templates simples, usando o control flow nativo (`@if`, `@for`, `@switch`).
- Use o componente padrão `<app-select>` (`AdevSelectComponent`), sempre alimentado por opções vindas do back-end (`OpcoesService`).
- Use linguagem amigável para usuários não técnicos na interface administrativa (ex.: "rodapé do site" em vez de "footer").

## Serviços e Estado

- Use `@Injectable({ providedIn: 'root' })` e `inject()` em vez de injeção via construtor.
- Mantenha transformações de estado puras e previsíveis (`set` e `update`, nunca `mutate`).
- Todas as listas de selects e configurações editáveis devem vir da API C# (`OpcoesService`, `AdminService`, `SitePublicoService`).
