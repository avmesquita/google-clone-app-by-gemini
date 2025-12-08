import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; // Necessário para ngFor

import { Observable, Subscription, switchMap } from 'rxjs';
import { SearchService } from '../../services/search';
import { ActivatedRoute } from '@angular/router';
import { environment } from '../../../environments/environment.development';

@Component({
  selector: 'app-results',
  templateUrl: './results.html',
  styleUrls: ['./results.scss'],
  standalone: true,
  imports: [CommonModule] // Adicione CommonModule para usar *ngFor
})
export class ResultsComponent implements OnInit, OnDestroy {
  searchResults$!: Observable<any[]>;
  currentSearchTerm: string = ''; // Variável para exibir o termo
  private queryParamsSubscription!: Subscription;

  constructor(
    private searchService: SearchService,
    private route: ActivatedRoute 
  ) { }

  ngOnInit() {
    // 1. Receber o Observable de resultados do serviço (para exibição no template)
    this.searchResults$ = this.searchService.searchResults$;

    // 2. ⭐️ Inscrever-se nas mudanças dos Query Params da URL
    this.queryParamsSubscription = this.route.queryParams
      .pipe(
        // switchMap garante que se a URL mudar novamente antes da busca anterior
        // terminar, a busca anterior é cancelada, evitando requisições desnecessárias.
        // Ele mapeia o Observable de 'queryParams' para um novo Observable da 'execução da busca'.
        switchMap(params => {
          const newTerm = params['q'] || ''; // Pega o novo valor do parâmetro 'q'
          
          if (newTerm && newTerm !== this.currentSearchTerm) {
            this.currentSearchTerm = newTerm; // Atualiza o termo para exibição
            
            // Reutiliza a lógica de ambiente para saber qual método executar
            const isDevMode = !environment.production && environment.searchApi === '';
            
            // Retorna o Observable de busca (real ou mock)
            if (isDevMode) {
                return this.searchService.executeSearchDevMode(newTerm);
            } else {
                // Lembre-se de importar o environment aqui ou tratar a apiUrl!
                // Assumindo que a apiUrl está disponível ou tratada no serviço.
                // Se a URL estiver no service, remova o segundo argumento:
                return this.searchService.executeSearch(newTerm); 
            }

          }
          // Se o termo não mudou ou está vazio, retorna um Observable vazio para não disparar nada.
          return this.searchService.searchResults$; 
        })
      )
      .subscribe({
        error: (err) => {
          console.error("Erro ao re-executar busca via URL:", err);
          // Tratar o erro de UI aqui
        }
      });
  }

  ngOnDestroy() {
    // 3. ⭐️ LIMPEZA: Remover a subscrição para evitar vazamento de memória
    if (this.queryParamsSubscription) {
      this.queryParamsSubscription.unsubscribe();
    }
  }  
}