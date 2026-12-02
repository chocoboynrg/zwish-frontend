import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { finalize } from 'rxjs';
import { CatalogProduct } from '../../catalog/models/catalog-product.model';
import { CatalogService } from '../../catalog/services/catalog.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-public-home-page',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <!-- HERO -->
    <section class="hero">
      <div class="hero-bg"></div>
      <div class="container">
        <div class="hero-content">
          <div class="hero-kicker">✦ La plateforme wishlist N°1</div>
          <h1 class="hero-title">
            Offrez ce<br />
            qui compte<br />
            <span class="hero-accent">vraiment.</span>
          </h1>
          <p class="hero-desc">
            Créez votre liste de vœux pour vos événements. Partagez-la. Recevez exactement ce que
            vous souhaitez.
          </p>
          <div class="hero-actions">
            <a routerLink="/app/events/new" class="btn-hero-primary">
              Créer mon événement
              <lucide-icon name="arrow-right" [size]="18" color="currentColor" [strokeWidth]="2" />
            </a>
            <a routerLink="/catalog" class="btn-hero-ghost">Voir le catalogue</a>
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><strong>500+</strong><span>Événements créés</span></div>
            <div class="hero-stat-sep"></div>
            <div class="hero-stat"><strong>2 400+</strong><span>Contributions</span></div>
            <div class="hero-stat-sep"></div>
            <div class="hero-stat"><strong>98%</strong><span>Satisfaction</span></div>
          </div>
        </div>

        <!-- Visual côté droit -->
        <div class="hero-visual">
          <div class="hero-card-main">
            <div class="event-preview">
              <div class="ep-header">
                <div class="ep-avatar">M</div>
                <div>
                  <div class="ep-name">Mariage de Marie</div>
                  <div class="ep-date">15 juin 2026 · 24 invités</div>
                </div>
                <span class="ep-badge">Live</span>
              </div>
              <div class="ep-items">
                <div class="ep-item">
                  <div class="ep-item-info">
                    <div class="ep-item-name">Robot Pâtissier</div>
                    <div class="ep-item-price">450 000 XOF</div>
                  </div>
                  <div class="ep-progress-wrap">
                    <div class="ep-progress-bar" style="width:78%"></div>
                  </div>
                  <div class="ep-item-pct">78%</div>
                </div>
                <div class="ep-item">
                  <div class="ep-item-info">
                    <div class="ep-item-name">Séjour Balnéaire</div>
                    <div class="ep-item-price">800 000 XOF</div>
                  </div>
                  <div class="ep-progress-wrap">
                    <div class="ep-progress-bar" style="width:45%"></div>
                  </div>
                  <div class="ep-item-pct">45%</div>
                </div>
                <div class="ep-item">
                  <div class="ep-item-info">
                    <div class="ep-item-name">Bijoux Artisanaux</div>
                    <div class="ep-item-price">120 000 XOF</div>
                  </div>
                  <div class="ep-progress-wrap">
                    <div class="ep-progress-bar ep-progress-done" style="width:100%"></div>
                  </div>
                  <div class="ep-item-pct done">✓</div>
                </div>
              </div>
              <a class="ep-btn">Contribuer →</a>
            </div>
          </div>
          <div class="hero-float-1">
            <lucide-icon name="heart" [size]="20" color="#FFD700" [strokeWidth]="1.8" />
            <span>Réservé !</span>
          </div>
          <div class="hero-float-2">
            <lucide-icon name="check-circle-2" [size]="16" color="#22c55e" [strokeWidth]="2" />
            <span>Paiement confirmé</span>
          </div>
        </div>
      </div>
    </section>

    <!-- TRUSTED BY / CHIFFRES -->
    <section class="trust-bar">
      <div class="container">
        <span class="trust-label">Ils nous font confiance</span>
        <div class="trust-items">
          <div class="trust-item"><lucide-icon name="calendar" [size]="17" aria-hidden="true" /> Anniversaires</div>
          <div class="trust-sep">·</div>
          <div class="trust-item"><lucide-icon name="heart" [size]="17" aria-hidden="true" /> Mariages</div>
          <div class="trust-sep">·</div>
          <div class="trust-item"><lucide-icon name="gift" [size]="17" aria-hidden="true" /> Baby Showers</div>
          <div class="trust-sep">·</div>
          <div class="trust-item"><lucide-icon name="award" [size]="17" aria-hidden="true" /> Diplômes</div>
          <div class="trust-sep">·</div>
          <div class="trust-item"><lucide-icon name="star" [size]="17" aria-hidden="true" /> Fêtes</div>
        </div>
      </div>
    </section>

    <section class="catalog-preview" aria-labelledby="catalog-preview-title">
      <div class="container">
        <div class="catalog-preview-heading">
          <div>
            <div class="catalog-preview-eyebrow">Des idées pour vos événements</div>
            <h2 id="catalog-preview-title">Découvrez le catalogue</h2>
            <p>Explorez des cadeaux et trouvez l'idée qui vous ressemble.</p>
          </div>
          <a routerLink="/catalog" class="catalog-preview-link">
            Voir tout le catalogue <lucide-icon name="arrow-right" [size]="18" aria-hidden="true" />
          </a>
        </div>
        @if (catalogLoading()) {
          <p role="status">Chargement des produits…</p>
        } @else if (catalogError()) {
          <div role="alert">
            <p>Impossible de charger les produits pour le moment.</p>
            <button type="button" class="catalog-retry" (click)="loadCatalog()">Réessayer</button>
          </div>
        } @else if (catalogProducts().length === 0) {
          <p>Aucun produit disponible pour le moment.</p>
        } @else {
          <div class="catalog-preview-grid">
            @for (product of catalogProducts(); track product.id) {
              <a class="catalog-preview-card" routerLink="/catalog" [queryParams]="{ item: product.id }">
                <div class="catalog-preview-image">
                  <lucide-icon name="gift" [size]="32" aria-hidden="true" />
                  @if (product.mainImageUrl) {
                    <img [src]="resolveImageUrl(product.mainImageUrl)" [alt]="product.name"
                      loading="lazy" (error)="hideBrokenImage($event)" />
                  }
                </div>
                <div class="catalog-preview-name">{{ product.name }}</div>
                <span>Voir le cadeau <lucide-icon name="arrow-right" [size]="15" aria-hidden="true" /></span>
              </a>
            }
          </div>
        }
      </div>
    </section>

    <!-- FEATURES DARK -->
    <section class="features-dark">
      <div class="features-bg"></div>
      <div class="container">
        <div class="section-eyebrow">Pourquoi ZWish</div>
        <h2 class="section-title-light">
          Tout ce dont vous avez besoin,<br />dans une seule plateforme.
        </h2>
        <div class="features-grid">
          <div class="feature-card-dark">
            <div class="feature-icon-wrap">
              <lucide-icon name="boxes" [size]="28" color="#FFD700" [strokeWidth]="1.8" />
            </div>
            <h3>Catalogue riche</h3>
            <p>Des milliers de produits classés par catégorie. Trouvez l'idée parfaite ou proposez la vôtre.</p>
          </div>
          <div class="feature-card-dark featured">
            <div class="feature-badge">★ Populaire</div>
            <div class="feature-icon-wrap">
              <lucide-icon name="users" [size]="28" color="#FFD700" [strokeWidth]="1.8" />
            </div>
            <h3>Contributions groupées</h3>
            <p>Vos invités contribuent ensemble à l'achat d'un cadeau qui compte vraiment. Transparent et simple.</p>
          </div>
          <div class="feature-card-dark">
            <div class="feature-icon-wrap">
              <lucide-icon name="shield" [size]="28" color="#FFD700" [strokeWidth]="1.8" />
            </div>
            <h3>Paiements sécurisés</h3>
            <p>Mobile Money, carte bancaire. Chaque centime est tracé et confirmé en temps réel.</p>
          </div>
          <div class="feature-card-dark">
            <div class="feature-icon-wrap">
              <lucide-icon name="activity" [size]="28" color="#FFD700" [strokeWidth]="1.8" />
            </div>
            <h3>Suivi en temps réel</h3>
            <p>Dashboard complet pour l'organisateur. Visualisez les contributions et l'avancement à chaque instant.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- HOW IT WORKS MINI -->
    <section class="how-mini">
      <div class="how-mini-bg"></div>
      <div class="container">
        <div class="section-eyebrow">Simple comme bonjour</div>
        <h2 class="section-title-light">Lancez-vous en 3 étapes</h2>
        <div class="steps-grid">
          <div class="step-item">
            <div class="step-num">01</div>
            <h3>Créez votre événement</h3>
            <p>Donnez un nom à votre occasion, ajoutez la date et une description. C'est tout.</p>
          </div>
          <div class="step-item">
            <div class="step-num">02</div>
            <h3>Construisez votre wishlist</h3>
            <p>Ajoutez des produits de notre catalogue ou faites une demande personnalisée.</p>
          </div>
          <div class="step-item">
            <div class="step-num">03</div>
            <h3>Partagez et recevez</h3>
            <p>Un lien unique. Vos invités contribuent en quelques clics, vous recevez ce qui vous fait vraiment plaisir.</p>
          </div>
        </div>
        <div class="how-mini-cta">
          <a routerLink="/how-it-works" class="btn-hero-ghost">En savoir plus</a>
        </div>
      </div>
    </section>

    <!-- CTA FINAL -->
    <section class="cta-final">
      <div class="cta-bg"></div>
      <div class="container">
        <div class="cta-content">
          <h2>Votre prochain événement<br />mérite le meilleur.</h2>
          <p>
            Rejoignez des centaines d'organisateurs qui font confiance à ZWish pour leurs moments
            importants.
          </p>
          <div class="cta-actions">
            <a routerLink="/app/events/new" class="btn-hero-primary">
              Commencer gratuitement
              <lucide-icon name="arrow-right" [size]="18" color="currentColor" [strokeWidth]="2" />
            </a>
            <a routerLink="/catalog" class="btn-hero-ghost">Explorer le catalogue</a>
          </div>
        </div>
      </div>
    </section>

  `,
  styles: [
    `
      :host {
        display: block;
        padding-top: 64px;
      }
      .container {
        max-width: 1280px;
        margin: 0 auto;
        padding: 0 24px;
      }
      .catalog-preview {
        padding: 72px 0;
        background: #f9fafb;
        color: #111827;
      }
      .catalog-preview-heading {
        display: flex;
        justify-content: space-between;
        align-items: end;
        gap: 20px;
        flex-wrap: wrap;
        margin-bottom: 28px;
      }
      .catalog-preview-eyebrow {
        color: #927400;
        text-transform: uppercase;
        font-size: .75rem;
        font-weight: 700;
        letter-spacing: .08em;
      }
      .catalog-preview-heading h2 { margin: 8px 0; font-size: clamp(1.7rem, 3vw, 2.4rem); }
      .catalog-preview-heading p { margin: 0; color: #4b5563; }
      .catalog-preview-link, .catalog-retry {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        color: #111827;
        background: #ffd700;
        border: 0;
        border-radius: 10px;
        padding: 12px 16px;
        font: inherit;
        font-weight: 700;
        text-decoration: none;
        cursor: pointer;
      }
      .catalog-preview-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
      .catalog-preview-card {
        overflow: hidden;
        background: white;
        border: 1px solid #e5e7eb;
        border-radius: 16px;
        color: #111827;
        text-decoration: none;
      }
      .catalog-preview-card:hover { border-color: #b59a00; }
      .catalog-preview-card:focus-visible { outline: 3px solid #927400; outline-offset: 3px; }
      .catalog-preview-image {
        position: relative;
        display: grid;
        place-items: center;
        aspect-ratio: 4 / 3;
        background: #f3f4f6;
        color: #6b7280;
      }
      .catalog-preview-image img { position: absolute; width: 100%; height: 100%; object-fit: cover; }
      .catalog-preview-name { padding: 16px 16px 8px; font-weight: 700; overflow-wrap: anywhere; }
      .catalog-preview-card > span {
        display: flex; align-items: center; gap: 6px; padding: 0 16px 16px;
        color: #4b5563; font-size: .875rem;
      }

      /* HERO */
      .hero {
        background: #000;
        min-height: 100vh;
        position: relative;
        display: flex;
        align-items: center;
        overflow: hidden;
      }
      .hero-bg {
        position: absolute;
        inset: 0;
        background:
          linear-gradient(to right, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.55) 55%, rgba(0,0,0,0.20) 100%),
          url('/home_page_hero.png') center / cover no-repeat;
      }
      .hero .container {
        position: relative;
        z-index: 1;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 80px;
        align-items: center;
        padding-top: 80px;
        padding-bottom: 80px;
      }
      .hero-content {
        display: flex;
        flex-direction: column;
        gap: 28px;
      }
      .hero-kicker {
        display: inline-flex;
        color: #ffd700;
        font-size: 0.82rem;
        font-weight: 700;
        letter-spacing: 0.1em;
        text-transform: uppercase;
      }
      .hero-title {
        font-size: clamp(3rem, 6vw, 5rem);
        font-weight: 900;
        line-height: 1;
        color: white;
        margin: 0;
        letter-spacing: -0.03em;
      }
      .hero-accent {
        color: #ffd700;
      }
      .hero-desc {
        color: rgba(255, 255, 255, 0.6);
        font-size: 1.1rem;
        line-height: 1.7;
        margin: 0;
        max-width: 480px;
      }
      .hero-actions {
        display: flex;
        gap: 14px;
        flex-wrap: wrap;
      }

      .btn-hero-primary {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        background: #ffd700;
        color: #000;
        font-weight: 800;
        font-size: 0.95rem;
        padding: 14px 28px;
        border-radius: 12px;
        text-decoration: none;
        transition: 0.2s;
      }
      .btn-hero-primary:hover {
        background: #ffc000;
        transform: translateY(-1px);
      }
      .btn-hero-ghost {
        display: inline-flex;
        align-items: center;
        color: rgba(255, 255, 255, 0.7);
        font-weight: 600;
        font-size: 0.95rem;
        padding: 14px 28px;
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.2);
        text-decoration: none;
        transition: 0.2s;
      }
      .btn-hero-ghost:hover {
        border-color: white;
        color: white;
      }

      .hero-stats {
        display: flex;
        align-items: center;
        gap: 24px;
        padding-top: 8px;
      }
      .hero-stat {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .hero-stat strong {
        color: white;
        font-size: 1.5rem;
        font-weight: 900;
      }
      .hero-stat span {
        color: rgba(255, 255, 255, 0.45);
        font-size: 0.78rem;
      }
      .hero-stat-sep {
        width: 1px;
        height: 32px;
        background: rgba(255, 255, 255, 0.1);
      }

      /* Hero Visual */
      .hero-visual {
        position: relative;
      }
      .hero-card-main {
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 24px;
        padding: 28px;
        backdrop-filter: blur(20px);
      }
      .event-preview {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }
      .ep-header {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .ep-avatar {
        width: 42px;
        height: 42px;
        border-radius: 50%;
        background: #ffd700;
        color: #000;
        font-weight: 900;
        font-size: 1.1rem;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .ep-name {
        color: white;
        font-weight: 700;
        font-size: 0.95rem;
      }
      .ep-date {
        color: rgba(255, 255, 255, 0.45);
        font-size: 0.78rem;
        margin-top: 2px;
      }
      .ep-badge {
        margin-left: auto;
        background: rgba(34, 197, 94, 0.2);
        color: #22c55e;
        padding: 3px 10px;
        border-radius: 999px;
        font-size: 0.72rem;
        font-weight: 700;
        border: 1px solid rgba(34, 197, 94, 0.3);
      }
      .ep-items {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .ep-item {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ep-item-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .ep-item-name {
        color: rgba(255, 255, 255, 0.8);
        font-size: 0.85rem;
        font-weight: 500;
      }
      .ep-item-price {
        color: rgba(255, 255, 255, 0.45);
        font-size: 0.78rem;
      }
      .ep-progress-wrap {
        height: 4px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 999px;
        overflow: hidden;
      }
      .ep-progress-bar {
        height: 100%;
        background: #ffd700;
        border-radius: 999px;
      }
      .ep-progress-done {
        background: #22c55e;
      }
      .ep-item-pct {
        color: #ffd700;
        font-size: 0.75rem;
        font-weight: 700;
        align-self: flex-end;
      }
      .ep-item-pct.done {
        color: #22c55e;
      }
      .ep-btn {
        display: block;
        text-align: center;
        background: #ffd700;
        color: #000;
        font-weight: 800;
        padding: 12px;
        border-radius: 12px;
        text-decoration: none;
        font-size: 0.9rem;
        margin-top: 4px;
      }

      .hero-float-1,
      .hero-float-2 {
        position: absolute;
        display: flex;
        align-items: center;
        gap: 8px;
        background: rgba(255, 255, 255, 0.08);
        backdrop-filter: blur(16px);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 999px;
        padding: 8px 14px;
        color: white;
        font-size: 0.8rem;
        font-weight: 600;
        animation: float 3s ease-in-out infinite;
      }
      .hero-float-1 {
        top: -20px;
        right: -20px;
        animation-delay: 0s;
      }
      .hero-float-2 {
        bottom: -16px;
        left: -16px;
        animation-delay: 1.5s;
      }
      @keyframes float {
        0%,
        100% {
          transform: translateY(0);
        }
        50% {
          transform: translateY(-8px);
        }
      }

      /* TRUST BAR */
      .trust-bar {
        background: #0a0a0a;
        border-top: 1px solid rgba(255, 255, 255, 0.06);
        border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        padding: 20px 0;
      }
      .trust-bar .container {
        display: flex;
        align-items: center;
        gap: 32px;
        flex-wrap: wrap;
        justify-content: center;
      }
      .trust-label {
        color: rgba(255, 255, 255, 0.3);
        font-size: 0.78rem;
        text-transform: uppercase;
        letter-spacing: 0.1em;
      }
      .trust-items {
        display: flex;
        align-items: center;
        gap: 16px;
        flex-wrap: wrap;
      }
      .trust-item {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: rgba(255, 255, 255, 0.55);
        font-size: 0.88rem;
      }
      .trust-sep {
        color: rgba(255, 255, 255, 0.15);
      }

      /* FEATURES DARK */
      .features-dark {
        background: #0a0a0a;
        padding: 100px 0;
        position: relative;
        overflow: hidden;
      }
      .features-bg {
        position: absolute;
        inset: 0;
        background:
          linear-gradient(rgba(0,0,0,0.80) 0%, rgba(0,0,0,0.72) 100%),
          url('/pourquoi_zwish.png') center / cover no-repeat;
      }
      .features-dark .container {
        position: relative;
        z-index: 1;
      }
      .section-eyebrow {
        color: #ffd700;
        font-size: 0.78rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.15em;
        margin-bottom: 16px;
      }
      .section-title-light {
        color: white;
        font-size: clamp(2rem, 4vw, 3rem);
        font-weight: 900;
        line-height: 1.15;
        letter-spacing: -0.02em;
        margin: 0 0 64px;
      }
      .features-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 20px;
      }

      .feature-card-dark {
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 20px;
        padding: 32px;
        display: flex;
        flex-direction: column;
        gap: 16px;
        transition: 0.25s;
        position: relative;
      }
      .feature-card-dark:hover {
        background: rgba(255, 255, 255, 0.06);
        border-color: rgba(255, 215, 0, 0.3);
        transform: translateY(-4px);
      }
      .feature-card-dark.featured {
        background: rgba(255, 215, 0, 0.05);
        border-color: rgba(255, 215, 0, 0.2);
      }
      .feature-badge {
        position: absolute;
        top: 20px;
        right: 20px;
        background: #ffd700;
        color: #000;
        font-size: 0.7rem;
        font-weight: 800;
        padding: 3px 10px;
        border-radius: 999px;
      }
      .feature-icon-wrap {
        width: 52px;
        height: 52px;
        border-radius: 14px;
        background: rgba(255, 215, 0, 0.1);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .feature-card-dark h3 {
        color: white;
        font-size: 1.05rem;
        font-weight: 700;
        margin: 0;
      }
      .feature-card-dark p {
        color: rgba(255, 255, 255, 0.5);
        font-size: 0.88rem;
        line-height: 1.65;
        margin: 0;
      }

      /* HOW MINI */
      .how-mini {
        padding: 100px 0;
        position: relative;
        overflow: hidden;
      }
      .how-mini-bg {
        position: absolute;
        inset: 0;
        background:
          linear-gradient(rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.70) 100%),
          url('/simple_comme_bonjour.png') center / cover no-repeat;
      }
      .how-mini .container {
        position: relative;
        z-index: 1;
      }
      .steps-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 32px;
        margin-bottom: 48px;
      }
      .step-item {
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 32px;
        background: rgba(255,255,255,0.05);
        border: 1px solid rgba(255,255,255,0.1);
        border-radius: 20px;
        backdrop-filter: blur(8px);
      }
      .step-num {
        font-size: 1.6rem;
        font-weight: 900;
        color: #ffd700;
        line-height: 1;
        font-family: monospace;
      }
      .step-item h3 {
        font-size: 1.05rem;
        font-weight: 800;
        color: white;
        margin: 0;
      }
      .step-item p {
        color: rgba(255,255,255,0.55);
        font-size: 0.88rem;
        line-height: 1.7;
        margin: 0;
      }
      .how-mini-cta {
        text-align: center;
      }

      /* CTA FINAL */
      .cta-final {
        padding: 120px 0;
        position: relative;
        overflow: hidden;
      }
      .cta-bg {
        position: absolute;
        inset: 0;
        background:
          linear-gradient(rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.65) 100%),
          url('/votre_prochain_evenement.png') center / cover no-repeat;
      }
      .cta-content {
        position: relative;
        text-align: center;
        max-width: 680px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: 24px;
        align-items: center;
      }
      .cta-content h2 {
        color: white;
        font-size: clamp(2rem, 5vw, 3.5rem);
        font-weight: 900;
        line-height: 1.1;
        letter-spacing: -0.03em;
        margin: 0;
      }
      .cta-content p {
        color: rgba(255, 255, 255, 0.55);
        font-size: 1.05rem;
        line-height: 1.7;
        margin: 0;
        max-width: 480px;
      }
      .cta-actions {
        display: flex;
        gap: 14px;
        justify-content: center;
        flex-wrap: wrap;
      }

      /* RESPONSIVE */
      @media (max-width: 1100px) {
        .features-grid { grid-template-columns: repeat(2, 1fr); }
      }
      @media (max-width: 900px) {
        .hero .container {
          grid-template-columns: 1fr;
          gap: 48px;
          padding-top: 48px;
        }
        .hero-visual { display: none; }
        .steps-grid { grid-template-columns: 1fr; }
        .catalog-preview-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @media (max-width: 640px) {
        .features-grid { grid-template-columns: 1fr; }
        .hero-stats { flex-wrap: wrap; gap: 16px; }
        .hero-stat-sep { display: none; }
      }
    `,
  ],
})
export class PublicHomePageComponent implements OnInit {
  private readonly catalogService = inject(CatalogService);
  private readonly destroyRef = inject(DestroyRef);
  readonly catalogProducts = signal<CatalogProduct[]>([]);
  readonly catalogLoading = signal(true);
  readonly catalogError = signal(false);

  ngOnInit(): void {
    this.loadCatalog();
  }

  loadCatalog(): void {
    this.catalogLoading.set(true);
    this.catalogError.set(false);
    this.catalogService.getProducts(undefined, 'ACTIVE')
      .pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.catalogLoading.set(false)))
      .subscribe({
        next: products => this.catalogProducts.set(products.filter(product => product.status === 'ACTIVE').slice(0, 4)),
        error: () => this.catalogError.set(true),
      });
  }

  resolveImageUrl(url: string): string {
    return url.startsWith('http') ? url : `${environment.apiBaseUrl.replace(/\/api$/, '')}${url}`;
  }

  hideBrokenImage(event: Event): void {
    if (event.target instanceof HTMLImageElement) event.target.style.display = 'none';
  }
}
