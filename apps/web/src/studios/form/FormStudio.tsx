import { useEffect, useState } from 'react';
import type {
  CommentAnchor,
  FormAnswerValue,
  FormData,
  FormField,
  FormResponse,
  PeerPresence,
} from '@afa/shared';
import {
  AlertCircleIcon,
  BarChart3Icon,
  CheckCircle2Icon,
  ClipboardCheckIcon,
  MessageSquareIcon,
  PlusIcon,
  SaveIcon,
  SendIcon,
  Settings2Icon,
  StarIcon,
  Trash2Icon,
} from 'lucide-react';
import { cn } from 'cn';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  ContextMenu,
  type ContextMenuEntry,
  SelectionActionBar,
  SelectionActionButton,
} from '../../components/ContextMenu.js';
import { clearFormResponses, submitFormResponse } from '../../lib/api.js';

interface FormStudioProps {
  artifactId: string;
  data: FormData;
  canEdit: boolean;
  editSecret: string | null;
  peers: PeerPresence[];
  responses: FormResponse[];
  jumpAnchor?: { anchor: CommentAnchor; seq: number } | null;
  onChange: (next: FormData, opts?: { checkpoint?: boolean; message?: string }) => void;
  onResponsesChange: (responses: FormResponse[]) => void;
  onSelectionAnchorChange?: (anchor: CommentAnchor | null) => void;
  onOpenComments?: () => void;
}

export function FormStudio({
  artifactId,
  data,
  canEdit,
  editSecret,
  responses,
  jumpAnchor,
  onChange,
  onResponsesChange,
  onSelectionAnchorChange,
  onOpenComments,
}: FormStudioProps) {
  const [tab, setTab] = useState<'fill' | 'results' | 'builder'>('fill');
  const [respondent, setRespondent] = useState('Reviewer');
  const [answers, setAnswers] = useState<Record<string, FormAnswerValue>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedOk, setSubmittedOk] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [clearError, setClearError] = useState<string | null>(null);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    fieldId: string;
  } | null>(null);
  const [addFieldOpen, setAddFieldOpen] = useState(false);
  const [newFieldKind, setNewFieldKind] = useState<FormField['kind']>('single_choice');
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldOptions, setNewFieldOptions] = useState('Option A, Option B, Option C');

  const selectedField = data.fields.find((f) => f.id === selectedFieldId) || null;

  // A first answer starts another response, so the last one's "saved" note goes.
  useEffect(() => {
    if (Object.keys(answers).length > 0) setSubmittedOk(false);
  }, [answers]);

  // Edit access can be lost while the builder is open.
  useEffect(() => {
    if (!canEdit && tab === 'builder') setTab('fill');
  }, [canEdit, tab]);

  const clearResponses = async () => {
    if (clearing || !window.confirm(`Delete all ${responses.length} responses? This can't be undone.`)) return;
    setClearError(null);
    setClearing(true);
    try {
      await clearFormResponses(artifactId, editSecret);
      onResponsesChange([]);
    } catch (err) {
      setClearError(err instanceof Error ? err.message : 'Could not clear the responses');
    } finally {
      setClearing(false);
    }
  };

  useEffect(() => {
    if (!jumpAnchor?.seq) return;
    if (jumpAnchor.anchor.fieldId) {
      setSelectedFieldId(jumpAnchor.anchor.fieldId);
      document
        .getElementById(`form-field-${jumpAnchor.anchor.fieldId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [jumpAnchor]);

  const selectField = (field: FormField | null) => {
    setSelectedFieldId(field?.id || null);
    onSelectionAnchorChange?.(field ? { fieldId: field.id, label: field.label } : null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    for (const f of data.fields) {
      if (f.required) {
        const val = answers[f.id];
        const empty =
          val === undefined ||
          val === '' ||
          (Array.isArray(val) && val.length === 0);
        if (empty) {
          setSubmitError(`Please answer "${f.label}" before submitting.`);
          return;
        }
      }
    }
    setSubmitting(true);
    try {
      const res = await submitFormResponse(artifactId, {
        respondent: respondent.trim() || 'Anonymous',
        answers,
      });
      onResponsesChange(res.responses);
      setSubmittedOk(true);
      setAnswers({});
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to submit response');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddField = () => {
    const label = newFieldLabel.trim();
    if (!label) return;
    const needsOptions = newFieldKind === 'single_choice' || newFieldKind === 'multi_choice';
    const nextField: FormField = {
      id: `field-${Date.now().toString(36)}`,
      kind: newFieldKind,
      label,
      required: false,
      ...(needsOptions
        ? {
            options: newFieldOptions
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
          }
        : {}),
    };
    onChange(
      { ...data, fields: [...data.fields, nextField] },
      { checkpoint: true, message: `Added field "${label}"` },
    );
    setNewFieldLabel('');
    setAddFieldOpen(false);
  };

  const buildMenuItems = (field: FormField): ContextMenuEntry[] => [
    {
      label: `Comment on "${field.label}"`,
      icon: <MessageSquareIcon className="size-3.5 text-primary" />,
      onSelect: () => {
        selectField(field);
        onOpenComments?.();
      },
    },
    ...(canEdit
      ? [
          { type: 'separator' } as const,
          {
            label: 'Delete Question',
            icon: <Trash2Icon className="size-3.5" />,
            danger: true,
            onSelect: () =>
              onChange(
                { ...data, fields: data.fields.filter((f) => f.id !== field.id) },
                { checkpoint: true, message: `Removed question "${field.label}"` },
              ),
          },
        ]
      : []),
  ];

  return (
    <div className="relative flex h-full flex-col bg-background text-foreground">
      <ScrollArea className="min-h-0 flex-1">
      {/* Header Toolbar: first in the scroll (chrome-flow), so it never covers the top of the form. */}
      <div data-chrome className="afa-toolbar chrome-flow sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-4 py-2">
        <div className="flex items-center gap-2">
          <Tabs
            value={tab}
            onValueChange={(v) => {
              if (v) setTab(v as typeof tab);
            }}
          >
            <TabsList>
              <TabsTrigger value="fill">
                <ClipboardCheckIcon data-icon="inline-start" />
                Fill / Vote
              </TabsTrigger>
              <TabsTrigger value="results">
                <BarChart3Icon data-icon="inline-start" />
                Live Results ({responses.length})
              </TabsTrigger>
              {canEdit && (
                <TabsTrigger value="builder">
                  <Settings2Icon data-icon="inline-start" />
                  Builder
                </TabsTrigger>
              )}
            </TabsList>
          </Tabs>

          {data.closed && <Badge variant="destructive">Closed</Badge>}

          {selectedField && (
            <SelectionActionBar className="afa-form-selection-actions">
              <Badge variant="secondary" className="max-w-44 justify-start">
                <span className="truncate">{selectedField.label}</span>
              </Badge>
              <SelectionActionButton
                icon={<MessageSquareIcon className="size-3 text-primary" />}
                label="Comment"
                onClick={() => onOpenComments?.()}
              />
            </SelectionActionBar>
          )}
        </div>

        {canEdit && (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Accept responses</span>
              <Switch
                checked={!data.closed}
                onCheckedChange={(checked) =>
                  onChange(
                    { ...data, closed: !checked },
                    { checkpoint: true, message: checked ? 'Opened form' : 'Closed form' },
                  )
                }
              />
            </div>
            <Button
              type="button"
              variant={tab === 'fill' ? 'outline' : 'cta'}
              size="sm"
              onClick={() => onChange(data, { checkpoint: true, message: 'Saved form schema' })}
            >
              <SaveIcon data-icon="inline-start" />
              Save Version
            </Button>
          </div>
        )}
      </div>

        <div className="mx-auto flex max-w-3xl flex-col gap-4 p-6">
          {data.description && (
            <p className="text-sm text-muted-foreground">{data.description}</p>
          )}

          {tab === 'fill' && (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {submittedOk && (
                <Alert>
                  <CheckCircle2Icon className="text-foreground" />
                  <AlertDescription className="flex items-center justify-between gap-2">
                    <span>Your response was saved cleanly in the artifact Durable Object.</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => setTab('results')}
                    >
                      View Live Results ({responses.length})
                    </Button>
                  </AlertDescription>
                </Alert>
              )}

              {submitError && (
                <Alert variant="destructive">
                  <AlertCircleIcon />
                  <AlertDescription>{submitError}</AlertDescription>
                </Alert>
              )}

              <Card>
                <CardContent className="pt-4">
                  <Field>
                    <FieldLabel>Your Name / Handle</FieldLabel>
                    <Input
                      value={respondent}
                      onChange={(e) => setRespondent(e.target.value)}
                      placeholder="Your name"
                    />
                  </Field>
                </CardContent>
              </Card>

              {data.fields.map((field) => {
                const selected = selectedFieldId === field.id;
                const val = answers[field.id];
                return (
                  <Card
                    key={field.id}
                    id={`form-field-${field.id}`}
                    onClick={() => selectField(field)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      selectField(field);
                      setContextMenu({ x: e.clientX, y: e.clientY, fieldId: field.id });
                    }}
                    className={cn(
                      'transition',
                      selected && 'ring-2 ring-primary',
                    )}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle className="text-sm">
                          {field.label}
                          {field.required && <span className="ml-1 text-destructive">*</span>}
                        </CardTitle>
                        <Badge variant="outline" className="text-[10px] uppercase">
                          {field.kind.replace('_', ' ')}
                        </Badge>
                      </div>
                      {field.description && (
                        <CardDescription>{field.description}</CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="flex flex-col gap-2">
                      {field.kind === 'single_choice' &&
                        (field.options || []).map((opt) => {
                          const picked = val === opt;
                          return (
                            <Button
                              key={opt}
                              type="button"
                              variant={picked ? 'default' : 'outline'}
                              onClick={(e) => {
                                e.stopPropagation();
                                setAnswers((prev) => ({ ...prev, [field.id]: opt }));
                              }}
                              className="h-auto justify-start px-3 py-2 text-left text-xs font-normal whitespace-normal"
                            >
                              {opt}
                            </Button>
                          );
                        })}

                      {field.kind === 'multi_choice' &&
                        (field.options || []).map((opt) => {
                          const current = Array.isArray(val) ? val : [];
                          const checked = current.includes(opt);
                          return (
                            <label
                              key={opt}
                              onClick={(e) => e.stopPropagation()}
                              className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border px-3 py-2 text-xs hover:bg-muted/40"
                            >
                              <Checkbox
                                checked={checked}
                                onCheckedChange={(next) => {
                                  const nextArr = next
                                    ? [...current, opt]
                                    : current.filter((x) => x !== opt);
                                  setAnswers((prev) => ({ ...prev, [field.id]: nextArr }));
                                }}
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}

                      {field.kind === 'rating' && (
                        <div className="flex items-center gap-2">
                          {[1, 2, 3, 4, 5].map((n) => {
                            const active = Number(val || 0) >= n;
                            return (
                              <Button
                                key={n}
                                type="button"
                                variant={Number(val) === n ? 'default' : 'outline'}
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setAnswers((prev) => ({ ...prev, [field.id]: n }));
                                }}
                              >
                                <StarIcon
                                  data-icon="inline-start"
                                  className={cn(active && 'fill-current')}
                                />
                                {n}
                              </Button>
                            );
                          })}
                        </div>
                      )}

                      {field.kind === 'boolean' && (
                        <div className="flex items-center gap-2">
                          {[true, false].map((flag) => (
                            <Button
                              key={String(flag)}
                              type="button"
                              variant={val === flag ? 'default' : 'outline'}
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                setAnswers((prev) => ({ ...prev, [field.id]: flag }));
                              }}
                            >
                              {flag ? 'Yes / Approve' : 'No / Decline'}
                            </Button>
                          ))}
                        </div>
                      )}

                      {field.kind === 'text' && (
                        <Input
                          value={typeof val === 'string' ? val : ''}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) =>
                            setAnswers((prev) => ({ ...prev, [field.id]: e.target.value }))
                          }
                          placeholder="Your answer..."
                        />
                      )}

                      {field.kind === 'textarea' && (
                        <Textarea
                          rows={3}
                          value={typeof val === 'string' ? val : ''}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) =>
                            setAnswers((prev) => ({ ...prev, [field.id]: e.target.value }))
                          }
                          placeholder="Share context or rationale..."
                        />
                      )}
                    </CardContent>
                  </Card>
                );
              })}

              <Button
                type="submit"
                variant="cta"
                size="lg"
                disabled={submitting || data.closed}
                className="w-full"
              >
                <SendIcon data-icon="inline-start" />
                {submitting ? 'Submitting...' : data.submitLabel || 'Submit Response'}
              </Button>
            </form>
          )}

          {tab === 'results' && (
            <div className="flex flex-col gap-4">
              {responses.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="py-10 text-center text-xs text-muted-foreground">
                    No responses recorded yet. Submit the first response in the Fill / Vote tab!
                  </CardContent>
                </Card>
              ) : (
                <>
                  {data.fields.map((field) => (
                    <Card key={field.id}>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">{field.label}</CardTitle>
                      </CardHeader>
                      <CardContent className="flex flex-col gap-2.5 text-xs">
                        {(field.kind === 'single_choice' || field.kind === 'multi_choice') &&
                          (field.options || []).map((opt) => {
                            const count = responses.filter((r) => {
                              const v = r.answers[field.id];
                              return Array.isArray(v) ? v.includes(opt) : v === opt;
                            }).length;
                            const pct = Math.round((count / responses.length) * 100);
                            return (
                              <div key={opt} className="flex flex-col gap-1">
                                <div className="flex justify-between">
                                  <span>{opt}</span>
                                  <span className="font-mono text-muted-foreground">
                                    {count} ({pct}%)
                                  </span>
                                </div>
                                <Progress value={pct} />
                              </div>
                            );
                          })}

                        {field.kind === 'boolean' &&
                          [
                            { label: 'Yes / Approve', val: true },
                            { label: 'No / Decline', val: false },
                          ].map((row) => {
                            const count = responses.filter(
                              (r) => r.answers[field.id] === row.val,
                            ).length;
                            const pct = Math.round((count / responses.length) * 100);
                            return (
                              <div key={row.label} className="flex flex-col gap-1">
                                <div className="flex justify-between">
                                  <span>{row.label}</span>
                                  <span className="font-mono text-muted-foreground">
                                    {count} ({pct}%)
                                  </span>
                                </div>
                                <Progress value={pct} />
                              </div>
                            );
                          })}

                        {field.kind === 'rating' && (() => {
                          const nums = responses
                            .map((r) => Number(r.answers[field.id]))
                            .filter((n) => n >= 1 && n <= 5);
                          const avg = nums.length
                            ? (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2)
                            : '—';
                          return (
                            <div className="flex items-center gap-3">
                              <span className="text-2xl font-bold tabular-nums">{avg}</span>
                              <span className="text-muted-foreground">
                                / 5 average ({nums.length} ratings)
                              </span>
                            </div>
                          );
                        })()}

                        {(field.kind === 'text' || field.kind === 'textarea') && (
                          <div className="flex flex-col gap-1.5">
                            {responses
                              .map((r) => ({
                                who: r.respondent,
                                text: String(r.answers[field.id] || '').trim(),
                              }))
                              .filter((x) => x.text)
                              .map((x, idx) => (
                                <div
                                  key={idx}
                                  className="rounded-xl border border-border bg-muted/30 px-3 py-2"
                                >
                                  <span className="font-semibold">{x.who}: </span>
                                  <span>{x.text}</span>
                                </div>
                              ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="text-sm">Submissions ({responses.length})</CardTitle>
                      {canEdit && (
                        <Button
                          type="button"
                          variant="destructive"
                          size="xs"
                          disabled={clearing || responses.length === 0}
                          onClick={() => void clearResponses()}
                        >
                          {clearing ? 'Clearing...' : 'Clear All'}
                        </Button>
                      )}
                      {clearError && <p role="alert" className="text-xs text-destructive">{clearError}</p>}
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Respondent</TableHead>
                            <TableHead>Submitted</TableHead>
                            <TableHead>Answers</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {responses.map((r) => (
                            <TableRow key={r.id}>
                              <TableCell className="font-medium">{r.respondent}</TableCell>
                              <TableCell className="font-mono text-xs text-muted-foreground">
                                {new Date(r.createdAt).toLocaleString()}
                              </TableCell>
                              <TableCell className="max-w-md truncate font-mono text-[11px]">
                                {JSON.stringify(r.answers)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          )}

          {tab === 'builder' && canEdit && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Questions ({data.fields.length})</h3>
                <Button type="button" size="sm" onClick={() => setAddFieldOpen(true)}>
                  <PlusIcon data-icon="inline-start" />
                  Add Question
                </Button>
              </div>
              {data.fields.map((field, idx) => (
                <Card key={field.id} size="sm">
                  <CardContent className="flex items-center justify-between gap-3 py-3 text-xs">
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold">
                        {idx + 1}. {field.label}
                      </div>
                      <div className="text-muted-foreground">
                        {field.kind}
                        {field.options ? ` · ${field.options.join(', ')}` : ''}
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() =>
                        onChange(
                          { ...data, fields: data.fields.filter((f) => f.id !== field.id) },
                          { checkpoint: true, message: `Removed "${field.label}"` },
                        )
                      }
                      aria-label={`Delete ${field.label}`}
                    >
                      <Trash2Icon className="text-destructive" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>

      <Dialog open={addFieldOpen} onOpenChange={setAddFieldOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Form Question</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <Field>
              <FieldLabel>Question Type</FieldLabel>
              <Select
                value={newFieldKind}
                onValueChange={(v) => setNewFieldKind(v as FormField['kind'])}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="single_choice">Single Choice</SelectItem>
                    <SelectItem value="multi_choice">Multiple Choice</SelectItem>
                    <SelectItem value="rating">1–5 Rating</SelectItem>
                    <SelectItem value="boolean">Yes / No</SelectItem>
                    <SelectItem value="text">Short Text</SelectItem>
                    <SelectItem value="textarea">Long Text</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>Label</FieldLabel>
              <Input
                value={newFieldLabel}
                onChange={(e) => setNewFieldLabel(e.target.value)}
                placeholder="Ask a question..."
              />
            </Field>
            {(newFieldKind === 'single_choice' || newFieldKind === 'multi_choice') && (
              <Field>
                <FieldLabel>Options (comma-separated)</FieldLabel>
                <Input
                  value={newFieldOptions}
                  onChange={(e) => setNewFieldOptions(e.target.value)}
                />
              </Field>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddFieldOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddField}>Add Question</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {contextMenu && (() => {
        const field = data.fields.find((f) => f.id === contextMenu.fieldId);
        if (!field) return null;
        return (
          <ContextMenu
            x={contextMenu.x}
            y={contextMenu.y}
            items={buildMenuItems(field)}
            onClose={() => setContextMenu(null)}
          />
        );
      })()}
    </div>
  );
}
