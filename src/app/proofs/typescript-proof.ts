import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-typescript-proof',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="proof-lead">This whole resume is typed data. If I mistyped a proof name, the site wouldn’t even build:</p>
    <pre class="proof-code"><span class="k">export type</span> ProofId =
  | <span class="s">'angular'</span> | <span class="s">'rxjs'</span> | <span class="s">'reactive-forms'</span> | <span class="s">'typescript'</span> <span class="c">// …</span>

<span class="k">export interface</span> Line &#123;
  text: <span class="k">string</span>;
  proof?: ProofId;   <span class="c">// underlined lines point at a proof</span>
&#125;

<span class="c">// ✗ Type '"rxj"' is not assignable to type 'ProofId'.</span>
&#123; text: <span class="s">'RxJS'</span>, proof: <span class="s">'rxj'</span> &#125;</pre>
    <p class="proof-meta">strict mode · src/app/data/resume.ts</p>
  `,
})
export class TypescriptProof {}
