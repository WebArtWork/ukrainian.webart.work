import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TPipe } from '../../feature/i18n/t.pipe';
import { CONTACT_EMAIL } from '../../feature/legal/legal.const';

/**
 * The privacy policy. Keep it in step with what the app stores: AccountService, firestore.rules
 * and the ukrainian_* keys in localStorage. Its translations live in /i18n/pages/privacy/.
 */
@Component({
	imports: [RouterLink, TPipe],
	templateUrl: './privacy.component.html',
})
export class PrivacyComponent {
	protected readonly updated = '7 November 2026';
	protected readonly email = CONTACT_EMAIL;
}
