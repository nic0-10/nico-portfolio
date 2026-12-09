import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

@Component({
  selector: 'app-queries-proof',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="proof-lead">
      The kind of fix that makes an HR screen go from sluggish to instant. Toggle between the two versions:
    </p>
    <div class="flex gap-2 mb-3" role="group" aria-label="Choose version">
      <button type="button" class="proof-chip" [class.on]="!after()" (click)="after.set(false)">Before</button>
      <button type="button" class="proof-chip" [class.on]="after()" (click)="after.set(true)">After</button>
    </div>
    @if (!after()) {
      <pre class="proof-code"><span class="c">// one query for the list… then one more per employee (the "N+1" problem)</span>
$employees = $db-&gt;query(<span class="s">"SELECT * FROM employees"</span>);
<span class="k">foreach</span> ($employees <span class="k">as</span> $e) &#123;
  $dept = $db-&gt;query(<span class="s">"SELECT name FROM departments WHERE id = $e[dept_id]"</span>);
&#125;
<span class="c">// 500 employees → 501 round trips to the database</span></pre>
    } @else {
      <pre class="proof-code"><span class="c">// one query, joined, only the columns the screen needs</span>
$rows = $db-&gt;prepare(<span class="s">"
  SELECT e.id, e.full_name, e.status, d.name AS dept
  FROM employees e
  JOIN departments d ON d.id = e.dept_id
  WHERE e.status = ?"</span>);

<span class="c">-- plus an index on the column we filter by</span>
<span class="k">CREATE INDEX</span> idx_employees_status <span class="k">ON</span> employees (status);
<span class="c">// 500 employees → 1 round trip</span></pre>
    }
    <p class="proof-meta">An illustrative example of the technique — written for this page, not the company’s code.</p>
  `,
})
export class QueriesProof {
  protected readonly after = signal(false);
}
