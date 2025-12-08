import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap, switchMap, of } from 'rxjs'; // Adicionado 'tap' e 'switchMap'
import { HttpClient } from '@angular/common/http'; // Importar HttpClient
import { SearchResult } from '../models/search-results.interface';
import { environment } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root',  
})
export class SearchService {
  private searchResultsSubject = new BehaviorSubject<SearchResult[]>([]);
  public searchResults$: Observable<SearchResult[]> = this.searchResultsSubject.asObservable();

// Dados de MOCK para o modo de desenvolvimento
  private mockResults: SearchResult[] = [
    {
      title: 'Resultado Mock 1: Configuração Standalone Angular',
      snippet: 'Detalhes sobre como configurar módulos e serviços em um projeto Angular standalone, usando provideHttpClient.',
      url: 'https://dev.angular.io/standalone/config1'
    },
    {
      title: 'Resultado Mock 2: Melhores Práticas de Serviços',
      snippet: 'Guia sobre a separação de preocupações: manter a lógica de comunicação (HttpClient) no Service e a lógica de UI no Componente.',
      url: 'https://dev.angular.io/services/best-practices'
    },
    {
      title: 'Resultado Mock 3: Exibição de Dados com Async Pipe',
      snippet: 'Como exibir dados reativos em templates Angular usando BehaviorSubject e o pipe async no ResultsComponent.',
      url: 'https://dev.angular.io/observables/async-pipe'
    },
  ];

  // Injetar o HttpClient no Service
  constructor(private http: HttpClient) { } 

  /**
   * Função para processar a busca, chamar a API e armazenar os resultados.
   * @param term O termo de pesquisa fornecido pelo componente.
   * @returns Observable da resposta da API.
   */
  executeSearch(term: string): Observable<SearchResult[]> {
    const params = { q: term };

    // O serviço faz o GET. O componente só precisa chamar este método.
    return this.http.get<SearchResult[]>(environment.searchApi, { params }).pipe(
      // Usamos 'tap' para interceptar o resultado SUCESSO antes de retorná-lo
      tap(response => {
        console.log('Dados recebidos e armazenados pelo Service:', response);
        // Armazenar os dados no Subject (para o ResultsComponent consumir)
        this.searchResultsSubject.next(response); 
      })
    );
  }

  executeSearchDevMode(term: string): Observable<SearchResult[]> {
    console.log(`[DEV MODE] Executando busca de mock para: ${term}`);    
    // 1. Usa a função 'of' do RxJS para criar um Observable que emite 
    // imediatamente os dados de mock e depois completa.
    return of(this.mockResults).pipe(
      // 2. Armazena os resultados de mock no Subject, assim como o método real faria.
      tap(response => {
        this.searchResultsSubject.next(response);
      })
    );
  }  
}