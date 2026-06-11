import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Clipboard, Eraser, ListChecks } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { formatRut, parseRutList, type RutFormat, validateRut } from '@/lib/rut';

const sample = `11111111-1
22222222-2
33333333-3`;

const formatLabels: Record<RutFormat, string> = {
  plain: '11111111-1',
  dots: '11.111.111-1',
  compact: '111111111',
};

export default function RutValidator() {
  const [input, setInput] = useState(sample);
  const [format, setFormat] = useState<RutFormat>('plain');
  const [onlyValid, setOnlyValid] = useState(true);
  const [copyState, setCopyState] = useState('Copiar');

  const results = useMemo(() => parseRutList(input).map(validateRut), [input]);
  const validResults = results.filter((result) => result.isValid);
  const invalidResults = results.filter((result) => !result.isValid);
  const outputResults = onlyValid ? validResults : results;
  const output = outputResults
    .map((result) => (result.isValid ? formatRut(result.body, result.verifier, format) : result.original))
    .join('\n');
  const hasInput = results.length > 0;

  async function copyOutput() {
    if (!output) return;

    await navigator.clipboard.writeText(output);
    setCopyState('Copiado');
    window.setTimeout(() => setCopyState('Copiar'), 1400);
  }

  return (
    <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <Card className="min-w-0">
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <CardTitle>Entrada y formato</CardTitle>
              <CardDescription>Se aceptan RUT con puntos, sin puntos, con guion o sin guion.</CardDescription>
            </div>
            <Badge variant={invalidResults.length ? 'destructive' : hasInput ? 'default' : 'secondary'}>
              {hasInput ? `${validResults.length}/${results.length} válidos` : 'Sin datos'}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid gap-2">
            <Label htmlFor="rut-input">RUT a validar</Label>
            <Textarea
              id="rut-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              spellCheck={false}
              className="min-h-56 resize-y font-mono text-sm leading-6"
              placeholder="Pega aquí una lista de RUT"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
            <div className="grid gap-2">
              <Label>Formato de salida</Label>
              <Select value={format} onValueChange={(value) => setFormat(value as RutFormat)}>
                <SelectTrigger aria-label="Formato de salida">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="plain">{formatLabels.plain}</SelectItem>
                  <SelectItem value="dots">{formatLabels.dots}</SelectItem>
                  <SelectItem value="compact">{formatLabels.compact}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <label className="flex min-h-10 items-center gap-3 rounded-md border border-border bg-card px-3 text-sm shadow-sm">
              <input
                type="checkbox"
                checked={onlyValid}
                onChange={(event) => setOnlyValid(event.target.checked)}
                className="size-4 accent-primary"
              />
              Solo exportar válidos
            </label>

            <Button type="button" variant="outline" onClick={() => setInput('')} className="w-full md:w-auto">
              <Eraser className="size-4" />
              Limpiar
            </Button>
          </div>

          {hasInput && invalidResults.length === 0 ? (
            <Alert variant="success" className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 size-5 text-primary" />
              <span>Todos los RUT ingresados son válidos.</span>
            </Alert>
          ) : null}

          {invalidResults.length > 0 ? (
            <Alert variant="destructive" className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 size-5 text-destructive" />
              <span>
                Hay {invalidResults.length} RUT inválido{invalidResults.length === 1 ? '' : 's'}. Revísalos en el panel
                de detalle.
              </span>
            </Alert>
          ) : null}

          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="rut-output">Resultado formateado</Label>
              <Button type="button" variant="secondary" size="sm" onClick={copyOutput} disabled={!output}>
                <Clipboard className="size-4" />
                {copyState}
              </Button>
            </div>
            <Textarea
              id="rut-output"
              value={output}
              readOnly
              spellCheck={false}
              className="min-h-44 resize-y bg-muted/50 font-mono text-sm leading-6"
              placeholder="El resultado aparecerá aquí"
            />
          </div>
        </CardContent>
      </Card>

      <aside className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ListChecks className="size-5 text-primary" />
              Resumen
            </CardTitle>
            <CardDescription>Conteo de la lista actual.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm">
            <Metric label="Total" value={results.length} />
            <Metric label="Válidos" value={validResults.length} tone="text-primary" />
            <Metric label="Inválidos" value={invalidResults.length} tone={invalidResults.length ? 'text-destructive' : ''} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Inválidos</CardTitle>
            <CardDescription>Motivo detectado por cada línea.</CardDescription>
          </CardHeader>
          <CardContent>
            {invalidResults.length ? (
              <ul className="space-y-2 text-sm">
                {invalidResults.map((result, index) => (
                  <li key={`${result.original}-${index}`} className="rounded-md border border-destructive/20 bg-destructive/5 p-3">
                    <div className="break-all font-mono text-foreground">{result.original}</div>
                    <div className="mt-1 text-muted-foreground">{result.reason}</div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm leading-6 text-muted-foreground">No hay RUT inválidos en la lista actual.</p>
            )}
          </CardContent>
        </Card>
      </aside>
    </section>
  );
}

function Metric({ label, value, tone = '' }: { label: string; value: number; tone?: string }) {
  return (
    <div className="flex items-center justify-between rounded-md border border-border bg-muted/40 px-3 py-2">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-semibold ${tone}`}>{value}</span>
    </div>
  );
}
