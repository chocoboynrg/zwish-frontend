import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-reset-password-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="card">
      <a routerLink="/">ZWish</a>
      <h1>Réinitialiser le mot de passe</h1>
      @if (!token) {
        <p role="alert">Lien de réinitialisation invalide.</p>
        <a routerLink="/forgot-password">Demander un nouveau lien</a>
      } @else if (done) {
        <p role="status">Mot de passe modifié. Vous pouvez vous connecter.</p>
        <a routerLink="/login">Se connecter</a>
      } @else {
        <form [formGroup]="form" (ngSubmit)="submit()">
          <label for="password">Nouveau mot de passe</label>
          <input id="password" type="password" formControlName="password" autocomplete="new-password" />
          <label for="confirmation">Confirmer le mot de passe</label>
          <input id="confirmation" type="password" formControlName="confirmation" autocomplete="new-password" />
          @if (error) { <p role="alert">{{ error }}</p> }
          <button type="submit" [disabled]="loading">{{ loading ? 'Modification...' : 'Modifier le mot de passe' }}</button>
        </form>
      }
    </main>
  `,
  styles: [`
    .card { max-width: 440px; margin: 8vh auto; padding: 32px; border: 1px solid #e5e7eb;
      border-radius: 20px; font-family: inherit; }
    form { display: grid; gap: 12px; margin: 24px 0; }
    input, button { padding: 12px; border-radius: 8px; border: 1px solid #9ca3af; font: inherit; }
    button { background: #111; color: white; cursor: pointer; }
    button:disabled { opacity: .6; cursor: not-allowed; }
  `],
})
export class ResetPasswordPageComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  readonly form = this.fb.nonNullable.group({
    password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(100)]],
    confirmation: ['', Validators.required],
  });
  token = '';
  loading = false;
  done = false;
  error = '';

  ngOnInit(): void {
    const url = new URL(window.location.href);
    const token = new URLSearchParams(url.hash.slice(1)).get('token') ?? '';
    this.token = /^[a-f0-9]{64}$/.test(token) ? token : '';
    if (url.hash) {
      url.hash = '';
      window.history.replaceState(window.history.state, '', url.toString());
    }
  }

  submit(): void {
    if (this.loading || !this.token) return;
    const { password, confirmation } = this.form.getRawValue();
    if (this.form.invalid || password !== confirmation) {
      this.error = 'Utilisez un mot de passe de 6 à 100 caractères et confirmez-le.';
      return;
    }
    this.loading = true;
    this.error = '';
    this.auth.resetPassword(this.token, password).subscribe({
      next: () => { this.loading = false; this.done = true; },
      error: () => {
        this.loading = false;
        this.error = 'Impossible de réinitialiser le mot de passe. Le lien est peut-être expiré.';
      },
    });
  }
}
