import 'package:flutter/material.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/models/materia_model.dart';

class HomeViewModel extends ChangeNotifier {
  final List<Materia> _materias = [];
  List<Materia> get materias => List.unmodifiable(_materias);

  // Estados do Formulário de Criação (MVVM Estrito)
  String _novoNomeMateria = '';
  Color _corSelecionada = AppTheme.gradeColors[0];

  Color get corSelecionada => _corSelecionada;

  void atualizarNome(String nome) {
    _novoNomeMateria = nome;
    // Não precisamos de notifyListeners aqui se for apenas texto interno
  }

  void selecionarCor(Color cor) {
    _corSelecionada = cor;
    notifyListeners(); // Notifica a View para mudar a cor do botão/seletor no diálogo
  }

  void salvarMateria() {
    if (_novoNomeMateria.isNotEmpty) {
      final nova = Materia(
        nome: _novoNomeMateria,
        // ignore: deprecated_member_use
        colorValue: _corSelecionada.value,
      );
      _materias.add(nova);
      
      // Reset de estado para a próxima criação
      _novoNomeMateria = '';
      _corSelecionada = AppTheme.gradeColors[0];
      
      notifyListeners();
    }
  }
}