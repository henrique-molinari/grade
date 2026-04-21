import 'package:equatable/equatable.dart';
import 'package:uuid/uuid.dart';

class Materia extends Equatable {
  final String id;
  final String nome;
  final int colorValue; // Cor salva como o valor inteiro (hex)

  Materia({String? id, required this.nome, required this.colorValue})
    : id = id ?? const Uuid().v4();

  @override
  List<Object?> get props => [id, nome, colorValue];

  // POO: Método para criar uma cópia alterada (imutabilidade)
  Materia copyWith({String? nome, int? colorValue}) {
    return Materia(
      id: id,
      nome: nome ?? this.nome,
      colorValue: colorValue ?? this.colorValue,
    );
  }
}
