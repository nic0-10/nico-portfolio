import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-cli-proof',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="proof-lead">The real commands that created and ship this site:</p>
    <pre class="proof-code"><span class="c"># scaffold</span>
<span class="k">ng new</span> nico-portfolio --style=scss --routing --ssr=false

<span class="c"># develop with hot reload</span>
<span class="k">ng serve</span>

<span class="c"># production build — every proof becomes its own lazy chunk</span>
<span class="k">ng build</span>

<span class="c"># ship</span>
<span class="k">vercel</span> --prod</pre>
    <p class="proof-meta">Angular CLI · esbuild-based application builder</p>
  `,
})
export class CliProof {}
