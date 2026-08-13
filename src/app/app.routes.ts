import { Routes } from '@angular/router';
import { InviteComponent } from './invite/invite';

export const routes: Routes = [
    {
        path: 'invite',
        component: InviteComponent
    },
    {
        path: '',
        redirectTo: 'invite',
        pathMatch: 'full'
    }
];
