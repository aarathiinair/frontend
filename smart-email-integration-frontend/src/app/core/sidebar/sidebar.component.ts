import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
    name: string;
    route: string;
    icon: string;
    // Removed minRole as roles are no longer used
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {
  
  private authService = inject(AuthService);

  // Keep all nav items visible to all authenticated users
  navItems: NavItem[] = [
    { name: 'Configuration', route: '/configure', icon: 'settings' },
    { name: 'Trigger Management', route: '/trigger', icon: 'event_note' },
    // { name: 'User Management', route: '/users', icon: 'person_add' },
    { name: 'Reporting', route: '/report', icon: 'monitoring' },
    // { name: 'Maintenance Window', route: '/maintenance', icon: 'build' }
    { name: 'Certificate Watcher', route: '/certificate', icon: 'card_membership' }
  ];

  activeRoute = '/configure'; 

  ngOnInit(): void {
    // Logic for filtering by role is removed as everyone sees all items
  }

  setActive(route: string): void {
      this.activeRoute = route;
  }
}