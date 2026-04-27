import { useMemo } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { HeartHandshake } from 'lucide-react';
import { Modal } from './Modal';
import { AMENITIES_LABELS } from '../config/options';

const schema = z.object({
  nota: z.enum(['1', '2', '3', '4', '5']),
  comentario: z.string().max(500, 'Comentário muito longo').optional(),
  marcadores: z.array(z.string()).optional()
});

type FormValues = z.infer<typeof schema>;

interface ReviewFormModalProps {
  aberto: boolean;
  onClose: () => void;
  onSubmit: (dados: { nota: number; comentario?: string; marcadores: string[] }) => Promise<void>;
}

export function ReviewFormModal({ aberto, onClose, onSubmit }: ReviewFormModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch
  } = useForm<FormValues>({
    resolver: zodResolver(schema) as Resolver<FormValues>,
    defaultValues: {
      nota: '5',
      comentario: '',
      marcadores: []
    }
  });

  const marcadoresSelecionados = watch('marcadores') ?? [];

  const mensagensErro = useMemo(() => {
    return Object.values(errors)
      .map((erro) => erro?.message)
      .filter(Boolean)
      .join(' • ');
  }, [errors]);

  const submit = handleSubmit(async (values) => {
    await onSubmit({
      nota: Number(values.nota),
      comentario: values.comentario,
      marcadores: values.marcadores ?? []
    });
    reset();
    onClose();
  });

  return (
    <Modal
      aberto={aberto}
      onClose={onClose}
      titulo="Compartilhar avaliação"
      descricao="Ajude outras pessoas LGBTQIAP+ a encontrarem espaços seguros"
    >
      <form className="form" onSubmit={submit}>
        <label>
          <span>Como você avalia este lugar?</span>
          <select {...register('nota')}>
            {[1, 2, 3, 4, 5].map((nota) => (
              <option key={nota} value={nota}>
                {nota} estrela{nota > 1 ? 's' : ''}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Conte sua experiência</span>
          <textarea rows={4} {...register('comentario')} placeholder="Relate como foi a acolhida, atendimento e segurança." />
        </label>

        <fieldset className="form__amenities">
          <legend>
            <HeartHandshake size={16} />
            Destaque pontos positivos
          </legend>
          <div className="form__amenities-grid">
            {Object.entries(AMENITIES_LABELS).map(([valor, rotulo]) => {
              const selecionado = marcadoresSelecionados.includes(valor);
              return (
                <label key={valor} className={selecionado ? 'ativo' : ''}>
                  <input type="checkbox" value={valor} {...register('marcadores')} />
                  <span>{rotulo}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {mensagensErro ? <p className="form__errors">{mensagensErro}</p> : null}

        <footer className="form__footer">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Enviando…' : 'Enviar avaliação'}
          </button>
        </footer>
      </form>
    </Modal>
  );
}
