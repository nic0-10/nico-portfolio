import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-visita-proof',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="proof-lead">
      <strong>Baguio VISITA</strong> is the city’s web platform for registering and monitoring tourists. I worked on it as a
      front-end developer at Altatech — building new features and maintaining existing ones.
    </p>
    <div class="proof-grid">
      <div class="box">
        <span class="proof-label">Built with</span>
        <ul>
          <li>Department of Tourism</li>
          <li>Tourism Promotions Board</li>
          <li>Altatech Solutions Inc.</li>
        </ul>
      </div>
      <div class="box">
        <span class="proof-label">What it does</span>
        <ul>
          <li>Tourist registration on the web</li>
          <li>Monitoring of tourist activity for the city</li>
          <li>Replaces slower manual steps for visitors</li>
        </ul>
      </div>
      <div class="box">
        <span class="proof-label">My part</span>
        <ul>
          <li>New features on the front end</li>
          <li>Maintenance and bug fixes</li>
          <li>Working alongside government partners</li>
        </ul>
      </div>
    </div>
    <p class="proof-meta">Screens and source belong to the client — happy to walk you through it in an interview.</p>
  `,
  styles: `
    .box { background: #fff; border: 1px solid #e3ddcf; border-radius: 4px; padding: 10px 12px; }
    ul { margin: 0; padding-left: 18px; font-size: 0.85rem; }
  `,
})
export class VisitaProof {}
