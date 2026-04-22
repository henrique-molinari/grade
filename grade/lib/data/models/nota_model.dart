import 'package:equatable/equatable.dart';

class Nota extends Equatable {
  final String materiaId; // Relaciona a nota com a matéria específica
  final String conteudo; // O texto da anotação

  const Nota({required this.materiaId, required this.conteudo});

  // Equatable garante que o Flutter saiba se a nota mudou comparando os valores
  @override
  List<Object?> get props => [materiaId, conteudo];

  // POO: Método para criar uma nova versão da nota mantendo a imutabilidade
  Nota copyWith({String? conteudo}) {
    return Nota(materiaId: materiaId, conteudo: conteudo ?? this.conteudo);
  }
}
