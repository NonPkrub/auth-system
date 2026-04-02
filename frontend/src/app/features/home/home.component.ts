import { Component, OnInit, signal, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Router } from "@angular/router";
import { AuthService } from "../../core/services/auth.service";

@Component({
  selector: "app-home",
  standalone: true,
  imports: [CommonModule],
  styles: [
    `
      :host {
        display: block;
      }

      .page {
        min-height: 100vh;
        background: #080b11;
      }
      .page::before {
        content: "";
        position: fixed;
        inset: 0;
        background-image:
          linear-gradient(rgba(16, 185, 129, 0.025) 1px, transparent 1px),
          linear-gradient(90deg, rgba(16, 185, 129, 0.025) 1px, transparent 1px);
        background-size: 40px 40px;
        pointer-events: none;
      }

      nav {
        position: sticky;
        top: 0;
        z-index: 50;
        background: rgba(15, 17, 23, 0.85);
        backdrop-filter: blur(12px);
        border-bottom: 1px solid #1a2235;
        padding: 0.9rem 2rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 1.05rem;
        font-weight: 700;
      }
      .brand-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: linear-gradient(135deg, #10b981, #84cc16);
      }
      .brand-name {
        color: #ecfdf5;
      }
      .brand-name span {
        color: #10b981;
      }

      .nav-right {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .avatar {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: linear-gradient(135deg, #10b981, #14b8a6, #84cc16);
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 14px;
        color: #fff;
      }
      .nav-username {
        font-size: 14px;
        color: #9ca3af;
      }
      .btn-logout {
        padding: 7px 16px;
        background: transparent;
        border: 1px solid #1e2a3a;
        border-radius: 50px;
        color: #6b7280;
        font-size: 13px;
        cursor: pointer;
        transition:
          border-color 0.2s,
          color 0.2s;
      }
      .btn-logout:hover {
        border-color: #f87171;
        color: #f87171;
      }

      /* Content */
      .content {
        max-width: 860px;
        margin: 0 auto;
        padding: 2rem 1rem;
        position: relative;
      }

      /* Banner */
      .banner {
        position: relative;
        background: linear-gradient(
          135deg,
          rgba(16, 185, 129, 0.1) 0%,
          rgba(20, 184, 166, 0.06) 50%,
          rgba(132, 204, 22, 0.04) 100%
        );
        border: 1px solid rgba(16, 185, 129, 0.2);
        border-radius: 20px;
        padding: 3rem 2.5rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 1.5rem;
        overflow: hidden;
      }

      /* glow blob */
      .banner-bg-glow {
        position: absolute;
        top: -80px;
        left: -80px;
        width: 300px;
        height: 300px;
        background: radial-gradient(
          circle,
          rgba(16, 185, 129, 0.15) 0%,
          transparent 70%
        );
        pointer-events: none;
      }

      .banner-inner {
        display: flex;
        align-items: center;
        gap: 1.5rem;
        position: relative;
      }

      .banner-emoji {
        font-size: 4rem;
        line-height: 1;
        filter: drop-shadow(0 0 20px rgba(16, 185, 129, 0.4));
      }

      .banner-greeting {
        margin: 0 0 4px;
        font-size: 14px;
        color: #10b981;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.1em;
      }

      .banner-name {
        margin: 0 0 6px;
        font-size: 3rem;
        font-weight: 700;
        color: #ecfdf5;
        line-height: 1.1;
        background: linear-gradient(135deg, #ecfdf5, #10b981);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .banner-sub {
        margin: 0;
        font-size: 14px;
        color: #4b5563;
      }

      .badge {
        position: relative;
        padding: 6px 14px;
        border-radius: 50px;
        background: rgba(16, 185, 129, 0.1);
        border: 1px solid rgba(16, 185, 129, 0.2);
        color: #10b981;
        font-size: 12px;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 6px;
        align-self: flex-start;
      }
      .badge-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #10b981;
        animation: pulse 2s infinite;
      }
      @keyframes pulse {
        0%,
        100% {
          opacity: 1;
        }
        50% {
          opacity: 0.3;
        }
      }
    `,
  ],
  template: `
    <div class="page">
      <nav>
        <div class="brand">
          <div class="brand-dot"></div>
          <span class="brand-name">Auth<span>System</span></span>
        </div>
        <div class="nav-right">
          <div class="avatar">{{ avatarLabel() }}</div>
          <span class="nav-username">{{ username() }}</span>
          <button class="btn-logout" (click)="logout()">ออกจากระบบ</button>
        </div>
      </nav>

      <div class="content">
        <div class="banner">
          <div class="banner-bg-glow"></div>
          <div class="banner-inner">
            <div class="banner-emoji">👋</div>
            <div class="banner-text">
              <p class="banner-greeting">ยินดีต้อนรับกลับ</p>
              <h1 class="banner-name">{{ username() }}</h1>
              <p class="banner-sub">เข้าสู่ระบบสำเร็จเรียบร้อยแล้ว</p>
            </div>
          </div>
          <div class="badge">
            <div class="badge-dot"></div>
            Active Session
          </div>
        </div>
      </div>
    </div>
  `,
})
export class HomeComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  username = signal("");
  avatarLabel = signal("");

  ngOnInit(): void {
    this.username.set(this.authService.getUsername() ?? "ผู้ใช้งาน");
    this.avatarLabel.set(this.username().charAt(0).toUpperCase());

    this.authService
      .getMe()
      .subscribe({ error: () => this.authService.logout() });
  }

  logout(): void {
    this.authService.logout();
  }
}
