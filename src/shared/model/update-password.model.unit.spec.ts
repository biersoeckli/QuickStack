import { profilePasswordChangeZodModel } from '@/shared/model/update-password.model';

describe('profilePasswordChangeZodModel', () => {
    it('preserves UTF-16 length validation for both password fields', () => {
        expect(profilePasswordChangeZodModel.safeParse({
            oldPassword: 'old',
            newPassword: '😀😀😀',
            confirmNewPassword: '😀😀😀',
        }).success).toBe(true);

        expect(profilePasswordChangeZodModel.safeParse({
            oldPassword: 'old',
            newPassword: '😀😀',
            confirmNewPassword: '😀😀',
        }).success).toBe(false);
    });
});
