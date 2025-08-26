// src/app/components/auth/login/login.ts
import { Component, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from 'src/app/services/auth.service';


@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.html',
  imports: [ReactiveFormsModule, RouterModule, NgIf],
})
export class LoginComponent {
  form: FormGroup;
  loginError: string | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  login() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, password } = this.form.value;
    this.authService.login(this.form.value).subscribe({
  next: (success) => {
    if (success) {
      this.router.navigate(['/dashboard']);
    } else {
      this.loginError = 'Login failed: Invalid response structure.';
    }
  },
  error: (err) => {
    this.loginError = 'Login failed: ' + (err.error?.message || 'Server error');
  }
});
  }
}
