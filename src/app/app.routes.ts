import { Routes } from '@angular/router';
import { SearchBarComponent } from './components/search-bar/search-bar';
import { ResultsComponent } from './components/results/results';

export const routes: Routes = [
  // Rota inicial (onde fica a barra de pesquisa)
  { path: '', component: SearchBarComponent }, 
  
  // Rota de resultados (onde os resultados serão exibidos)
  { path: 'results', component: ResultsComponent }, 
  
  // Rota curinga (para 404)
  { path: '**', redirectTo: '' }
];
