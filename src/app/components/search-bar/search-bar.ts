import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router'; 
import { CommonModule } from '@angular/common'; // Para usar *ngIf, etc.
import { SearchService } from '../../services/search';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';

@Component({
  selector: 'app-search-bar',
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.scss',
  imports: [
    FormsModule, 
    CommonModule
  ],  
})
export class SearchBarComponent {
  searchTerm: string = ''; 
  
  constructor(private router: Router, private searchService: SearchService) { }

  onSearchSubmit() {
    if (!this.searchTerm.trim()) {
      return;
    }

    let searchObservable: Observable<any>;

    if (!environment.production && environment.searchApi == '') {
      // Usa o novo método para testes
      searchObservable = this.searchService.executeSearchDevMode(this.searchTerm);
    } else {
      // Usa o método real para produção
      searchObservable = this.searchService.executeSearch(this.searchTerm);
    }
    
    searchObservable.subscribe({
      next: () => {
        // Navega após o service ter processado (mock ou real)
        this.router.navigate(['/results'], { 
          queryParams: { q: this.searchTerm } 
        });
      },
      error: (error) => {
        console.error('Erro na pesquisa:', error);
      }
    });
  }
}