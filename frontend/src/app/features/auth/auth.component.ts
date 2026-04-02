import { Component, signal, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
} from "@angular/forms";
import { Router } from "@angular/router";
import { AuthService } from "../../core/services/auth.service";

// PrimeNG
import { ButtonModule } from "primeng/button";
import { InputTextModule } from "primeng/inputtext";
import { PasswordModule } from "primeng/password";
import { ToastModule } from "primeng/toast";
import { RippleModule } from "primeng/ripple";
import { MessageService } from "primeng/api";

function passwordMatch(control: AbstractControl): ValidationErrors | null {
  const p = control.get("password");
  const c = control.get("confirmPassword");
  return p && c && p.value !== c.value ? { mismatch: true } : null;
}

@Component({
  selector: "app-auth",
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    PasswordModule,
    ToastModule,
    RippleModule,
  ],
  providers: [MessageService],
  styles: [
    `
      :host {
        display: block;
      }

      .page {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #080b11;
        padding: 1rem;
      }

      /* subtle bg grid */
      .page::before {
        content: "";
        position: fixed;
        inset: 0;
        background-image:
          linear-gradient(rgba(16, 185, 129, 0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(16, 185, 129, 0.03) 1px, transparent 1px);
        background-size: 40px 40px;
        pointer-events: none;
      }

      .card {
        position: relative;
        width: 100%;
        max-width: 420px;
        background: #0f1117;
        border-radius: 20px;
        border: 1px solid #1a2235;
        padding: 1.75rem;
        overflow: hidden;
      }

      /* glow top-left accent */
      .card::before {
        content: "";
        position: absolute;
        top: -60px;
        left: -60px;
        width: 200px;
        height: 200px;
        background: radial-gradient(
          circle,
          rgba(16, 185, 129, 0.12) 0%,
          transparent 70%
        );
        pointer-events: none;
      }

      /* ── Pill switcher ── */
      .pill-wrap {
        position: relative;
        background: #080b11;
        border-radius: 50px;
        padding: 5px;
        display: grid;
        grid-template-columns: 1fr 1fr;
        margin-bottom: 2rem;
        border: 1px solid #1a2235;
      }

      .pill-track {
        position: absolute;
        top: 5px;
        left: 5px;
        width: calc(50% - 5px);
        height: calc(100% - 10px);
        border-radius: 50px;
        background: linear-gradient(135deg, #10b981, #14b8a6, #84cc16);
        transition: transform 0.32s cubic-bezier(0.4, 0, 0.2, 1);
        z-index: 0;
      }
      .pill-track.right {
        transform: translateX(100%);
      }

      .tab-btn {
        position: relative;
        z-index: 1;
        padding: 10px;
        border: none;
        background: transparent;
        border-radius: 50px;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        color: #4b5563;
        transition: color 0.25s;
        letter-spacing: 0.01em;
      }
      .tab-btn.active {
        color: #fff;
        font-weight: 600;
      }

      /* ── Slide panels ── */
      .panels-outer {
        overflow: hidden;
      }

      .panels-track {
        display: flex;
        width: 200%;
        transition: transform 0.38s cubic-bezier(0.4, 0, 0.2, 1);
      }
      .panels-track.right {
        transform: translateX(-50%);
      }

      .panel {
        width: 50%;
        flex-shrink: 0;
      }

      /* ── Typography ── */
      .panel-title {
        font-size: 21px;
        font-weight: 600;
        color: #ecfdf5;
        margin: 0 0 4px;
      }
      .panel-sub {
        font-size: 13px;
        color: #4b5563;
        margin: 0 0 1.75rem;
      }

      /* ── Fields ── */
      .field {
        margin-bottom: 1.1rem;
      }
      .field label {
        display: block;
        font-size: 11px;
        font-weight: 500;
        color: #6b7280;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        margin-bottom: 6px;
      }

      .field input {
        width: 100%;
        padding: 11px 14px;
        background: #161b27;
        border: 1px solid #1e2a3a;
        border-radius: 10px;
        color: #e2e8f0;
        font-size: 14px;
        outline: none;
        transition:
          border-color 0.2s,
          box-shadow 0.2s;
      }
      .field input:focus {
        border-color: #10b981;
        box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
      }
      .field input::placeholder {
        color: #2d3748;
      }

      /* override PrimeNG password */
      :host ::ng-deep .p-password {
        width: 100%;
      }
      :host ::ng-deep .p-password input {
        width: 100%;
        padding: 11px 14px;
        background: #161b27 !important;
        border: 1px solid #1e2a3a !important;
        border-radius: 10px !important;
        color: #e2e8f0 !important;
        font-size: 14px;
      }
      :host ::ng-deep .p-password input:focus {
        border-color: #10b981 !important;
        box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1) !important;
      }
      :host ::ng-deep .p-password input::placeholder {
        color: #2d3748 !important;
      }

      .err-msg {
        display: block;
        font-size: 11px;
        color: #f87171;
        margin-top: 4px;
      }

      /* ── Forgot ── */
      .forgot {
        text-align: right;
        margin-bottom: 1.2rem;
      }
      .forgot a {
        font-size: 12px;
        color: #10b981;
        text-decoration: none;
      }
      .forgot a:hover {
        text-decoration: underline;
      }

      /* ── Error banner ── */
      .err-banner {
        background: rgba(248, 113, 113, 0.08);
        border: 1px solid rgba(248, 113, 113, 0.2);
        color: #f87171;
        padding: 10px 14px;
        border-radius: 10px;
        font-size: 13px;
        margin-bottom: 1rem;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      /* ── Submit button ── */
      .btn-main {
        width: 100%;
        padding: 13px;
        border: none;
        border-radius: 50px;
        font-size: 15px;
        font-weight: 600;
        cursor: pointer;
        background: linear-gradient(
          135deg,
          #10b981 0%,
          #14b8a6 50%,
          #84cc16 100%
        );
        color: #fff;
        letter-spacing: 0.02em;
        transition:
          opacity 0.2s,
          transform 0.15s;
        position: relative;
      }
      .btn-main:hover:not(:disabled) {
        opacity: 0.88;
        transform: translateY(-1px);
      }
      .btn-main:active:not(:disabled) {
        transform: scale(0.98);
      }
      .btn-main:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }

      /* loading spinner inside button */
      .btn-main .spinner {
        display: inline-block;
        width: 14px;
        height: 14px;
        border: 2px solid rgba(255, 255, 255, 0.3);
        border-top-color: #fff;
        border-radius: 50%;
        animation: spin 0.7s linear infinite;
        margin-right: 6px;
        vertical-align: middle;
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }

      /* ── Divider ── */
      .divider {
        display: flex;
        align-items: center;
        gap: 10px;
        margin: 1.25rem 0;
        color: #374151;
        font-size: 12px;
      }
      .divider::before,
      .divider::after {
        content: "";
        flex: 1;
        height: 1px;
        background: #1a2235;
      }
      .link {
        color: #10b981;
        text-decoration: none;
        cursor: pointer;
      }
      .link:hover {
        text-decoration: underline;
      }
    `,
  ],
  template: `
    <p-toast />
    <div class="page">
      <div class="card">
        <div class="pill-wrap">
          <div class="pill-track" [class.right]="isRegister()"></div>
          <button
            class="tab-btn"
            [class.active]="!isRegister()"
            (click)="setTab('login')"
          >
            เข้าสู่ระบบ
          </button>
          <button
            class="tab-btn"
            [class.active]="isRegister()"
            (click)="setTab('register')"
          >
            สมัครสมาชิก
          </button>
        </div>

        <!-- Panels track -->
        <div class="panels-outer">
          <div class="panels-track" [class.right]="isRegister()">
            <!-- ── LOGIN ── -->
            <div class="panel">
              <p class="panel-title">ยินดีต้อนรับกลับ</p>
              <p class="panel-sub">ลงชื่อเข้าใช้บัญชีของคุณ</p>

              <form [formGroup]="loginForm" (ngSubmit)="onLogin()">
                <div class="field">
                  <label>ชื่อผู้ใช้งาน</label>
                  <input
                    type="text"
                    formControlName="username"
                    placeholder="กรอกชื่อผู้ใช้งาน"
                  />
                  @if (lf["username"].touched && lf["username"].invalid) {
                    <span class="err-msg">กรุณากรอกชื่อผู้ใช้งาน</span>
                  }
                </div>

                <div class="field">
                  <label>รหัสผ่าน</label>
                  <p-password
                    formControlName="password"
                    placeholder="••••••••"
                    [feedback]="false"
                    [toggleMask]="true"
                  />
                  @if (lf["password"].touched && lf["password"].invalid) {
                    <span class="err-msg">กรุณากรอกรหัสผ่าน</span>
                  }
                </div>

                <div class="forgot"><a href="#">ลืมรหัสผ่าน?</a></div>

                @if (loginError()) {
                  <div class="err-banner">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    {{ loginError() }}
                  </div>
                }

                <button
                  type="submit"
                  class="btn-main"
                  [disabled]="loginForm.invalid || loginLoading()"
                >
                  @if (loginLoading()) {
                    <span class="spinner"></span>
                  }
                  {{
                    loginLoading() ? "กำลังเข้าสู่ระบบ..." : "ลงชื่อเข้าใช้งาน"
                  }}
                </button>
              </form>
            </div>

            <!-- ── REGISTER ── -->
            <div class="panel">
              <p class="panel-title">สร้างบัญชีใหม่</p>
              <p class="panel-sub">กรอกข้อมูลเพื่อสมัครสมาชิก</p>

              <form [formGroup]="registerForm" (ngSubmit)="onRegister()">
                <div class="field">
                  <label>ชื่อผู้ใช้งาน</label>
                  <input
                    type="text"
                    formControlName="username"
                    placeholder="กรอกชื่อผู้ใช้งาน"
                  />
                  @if (
                    rf["username"].touched &&
                    rf["username"].errors?.["minlength"]
                  ) {
                    <span class="err-msg">อย่างน้อย 3 ตัวอักษร</span>
                  }
                </div>

                <div class="field">
                  <label>รหัสผ่าน</label>
                  <p-password
                    formControlName="password"
                    placeholder="••••••••"
                    [toggleMask]="true"
                    [feedback]="false"
                  />
                  @if (
                    rf["password"].touched &&
                    rf["password"].errors?.["minlength"]
                  ) {
                    <span class="err-msg">อย่างน้อย 6 ตัวอักษร</span>
                  }
                </div>

                <div class="field">
                  <label>ยืนยันรหัสผ่าน</label>
                  <p-password
                    formControlName="confirmPassword"
                    placeholder="••••••••"
                    [toggleMask]="true"
                    [feedback]="false"
                  />
                  @if (
                    registerForm.errors?.["mismatch"] &&
                    rf["confirmPassword"].touched
                  ) {
                    <span class="err-msg">รหัสผ่านไม่ตรงกัน</span>
                  }
                </div>

                @if (registerError()) {
                  <div class="err-banner">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    {{ registerError() }}
                  </div>
                }

                <button
                  type="submit"
                  class="btn-main"
                  [disabled]="registerForm.invalid || registerLoading()"
                >
                  @if (registerLoading()) {
                    <span class="spinner"></span>
                  }
                  {{ registerLoading() ? "กำลังสมัคร..." : "สมัครสมาชิก" }}
                </button>
              </form>

              <div class="divider">
                <span
                  >มีบัญชีอยู่แล้ว?
                  <span class="link" (click)="setTab('login')"
                    >เข้าสู่ระบบ</span
                  >
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AuthComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private messageService = inject(MessageService);

  isRegister = signal(false);
  loginLoading = signal(false);
  registerLoading = signal(false);
  loginError = signal("");
  registerError = signal("");

  loginForm: FormGroup = this.fb.group({
    username: ["", Validators.required],
    password: ["", Validators.required],
  });

  registerForm: FormGroup = this.fb.group(
    {
      username: ["", [Validators.required, Validators.minLength(3)]],
      password: ["", [Validators.required, Validators.minLength(6)]],
      confirmPassword: ["", Validators.required],
    },
    { validators: passwordMatch },
  );

  get lf() {
    return this.loginForm.controls;
  }
  get rf() {
    return this.registerForm.controls;
  }

  setTab(tab: "login" | "register"): void {
    this.isRegister.set(tab === "register");
    this.loginError.set("");
    this.registerError.set("");
  }

  onLogin(): void {
    if (this.loginForm.invalid) return;
    this.loginLoading.set(true);
    this.loginError.set("");

    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        this.loginLoading.set(false);
        this.router.navigate(["/home"]);
      },
      error: (err) => {
        this.loginLoading.set(false);
        this.loginError.set(err.error?.error ?? "เกิดข้อผิดพลาด กรุณาลองใหม่");
      },
    });
  }

  onRegister(): void {
    if (this.registerForm.invalid) return;
    this.registerLoading.set(true);
    this.registerError.set("");

    const { username, password, confirmPassword } = this.registerForm.value;
    this.authService
      .register({ username, password, confirm_password: confirmPassword })
      .subscribe({
        next: () => {
          this.authService.login({ username, password }).subscribe({
            next: () => {
              this.registerLoading.set(false);
              this.router.navigate(["/home"]);
            },
            error: () => {
              this.registerLoading.set(false);
              this.messageService.add({
                severity: "success",
                summary: "สำเร็จ",
                detail: "สมัครสมาชิกเรียบร้อย กรุณาเข้าสู่ระบบ",
              });
              setTimeout(() => this.setTab("login"), 1200);
            },
          });
        },
        error: (err) => {
          this.registerLoading.set(false);
          this.registerError.set(
            err.error?.error ?? "เกิดข้อผิดพลาด กรุณาลองใหม่",
          );
        },
      });
  }
}
