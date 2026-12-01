import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="card">
      <a routerLink="/">ZWish</a>
      <h1>Mot de passe oublié</h1>
      <p>Indiquez votre adresse email pour demander un lien de réinitialisation.</p>
      @if (sent) {
        <p role="status">Si un compte correspond à cette adresse, un email peut être envoyé.
          Consultez votre boîte de réception et vos spams.</p>
      } @else {
        <form [formGroup]="form" (ngSubmit)="submit()">
          <label for="email">Adresse email</label>
          <input id="email" type="email" formControlName="email" autocomplete="email" />
          @if (form.controls.email.touched && form.controls.email.invalid) {
            <p role="alert">Saisissez une adresse email valide.</p>
          }
          @if (error) { <p role="alert">{{ error }}</p> }
          <button type="submit" [disabled]="loading">{{ loading ? 'Envoi...' : 'Envoyer le lien' }}</button>
        </form>
      }
      <a routerLink="/login">Retour à la connexion</a>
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
export class ForgotPasswordPageComponent {
  private readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  readonly form = this.fb.nonNullable.group({ email: ['', [Validators.required, Validators.email]] });
  loading = false;
  sent = false;
  error = '';

  submit(): void {
    if (this.loading) return;
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.error = '';
    this.auth.forgotPassword(this.form.controls.email.value.trim()).subscribe({
      next: () => { this.loading = false; this.sent = true; },
      error: () => { this.loading = false; this.error = 'Impossible de traiter la demande. Réessayez.'; },
    });
  }
}
