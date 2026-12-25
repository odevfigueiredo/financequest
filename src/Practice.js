import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useTheme, H, Body, Icon, T, Tap, Bar, Button, Chip, Field, Pic, Row } from './ui';
import { simulate, register, money } from './journey';
import { analyzeOcrText, buildCsv, buildPortfolioAnalytics, formatCurrency as brl } from './mobileGameLogic';
import { INVESTMENT_TYPES } from './gameData';
import { share } from './share';
function Metric({ label, value, color }) {
  const { s } = useTheme();
  return (
    <View style={[s.spread, { flexWrap: 'wrap' }]}>
      <Body numberOfLines={1} adjustsFontSizeToFit size={15}>
        {label}
      </Body>
      <T color={color} weight="black">
        {value}
      </T>
    </View>
  );
}
export function Practice({ go }) {
  return (
    <>
      <H size={29}>Praticar</H>
      <Body>Escolha um exemplo. Todos os valores são fictícios e você pode mudar os números à vontade.</Body>
      <Row
        image="growth"
        testID="sim"
        label="Juros compostos"
        description="Quanto posso acumular com o tempo?"
        onPress={() => go('simulate')}
      />
      <Row
        image="pig"
        label="Planejar uma meta"
        description="Descubra quanto separar por mês"
        onPress={() => go('goal')}
      />
      <Row
        image="wallet"
        testID="wallet"
        label="Carteira de treino"
        description="Simule aportes e compare os riscos"
        onPress={() => go('wallet')}
      />
      <Row
        image="shield"
        label="Comparar crédito"
        description="Compare as parcelas e o custo total"
        onPress={() => go('credit')}
      />
    </>
  );
}
export function Simulation() {
  const { C, s } = useTheme();
  const [inputs, setInputs] = useState({ initial: '100', monthly: '50', rate: '6', months: '24' });
  const result = simulate(inputs);
  const field = (key, label) => (
    <Field
      testID={'sim-' + key}
      style={s.fill}
      label={label}
      value={inputs[key]}
      onChangeText={(text) => setInputs({ ...inputs, [key]: text })}
    />
  );
  return (
    <>
      <H size={27}>Juros compostos</H>
      <View style={s.card}>
        <View style={s.row}>
          {field('initial', 'Início (R$)')}
          {field('monthly', 'Por mês (R$)')}
        </View>
        <View style={s.row}>
          {field('rate', 'Taxa anual (%)')}
          {field('months', 'Meses')}
        </View>
        <View style={s.wrap}>
          {[12, 24, 60, 120].map((n) => (
            <Chip
              key={n}
              active={+inputs.months === n}
              onPress={() => setInputs({ ...inputs, months: String(n) })}
              label={n / 12 + (n === 12 ? ' ano' : ' anos')}
            />
          ))}
        </View>
      </View>
      {result ? (
        <View style={[s.card, { backgroundColor: C.soft, borderColor: C.softLine }]}>
          <T weight="bold" color={C.deep}>
            Total bruto em {inputs.months} meses
          </T>
          <H testID="total" size={30} color={C.deep}>
            {brl(result.total)}
          </H>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 93, gap: 5 }}>
            {result.points.map((v, i) => (
              <View
                key={i}
                style={{
                  height: Math.max(3, (93 * v) / result.total),
                  flex: 1,
                  backgroundColor: i === result.points.length - 1 ? C.purple : '#BBA4FF',
                  borderRadius: 5,
                }}
              />
            ))}
          </View>
          <View style={s.spread}>
            <Body size={13}>Hoje</Body>
            <Body size={13}>Mês {inputs.months}</Body>
          </View>
          <Metric label="Você colocou" value={brl(result.paid)} />
          <Metric label="Juros acumulados" color={C.green} value={brl(result.interest)} />
        </View>
      ) : (
        <T color={C.red}>
          Use valores positivos ou zero, taxa de 0 a 50% e prazo de 1 a 600 meses inteiros. Informe algum valor
          para aplicar.
        </T>
      )}
      <Body size={15}>
        A taxa anual efetiva é convertida em taxa mensal equivalente. Os aportes entram no fim do mês. A
        simulação usa taxa constante e ignora inflação, impostos e custos. O retorno real pode ser diferente.
      </Body>
    </>
  );
}
export function Goal() {
  const { C, s } = useTheme();
  const [target, setTarget] = useState('600'),
    [saved, setSaved] = useState('120'),
    [months, setMonths] = useState('6');
  const valid = money(target) > 0 && money(saved) !== null && /^\d{1,3}$/.test(months) && +months > 0;
  const missing = Math.max(0, Math.round(money(target) * 100) - Math.round(money(saved) * 100));
  return (
    <>
      <H size={27}>Planejar uma meta</H>
      <View style={s.card}>
        <Field label="Quanto custa? (R$)" value={target} onChangeText={setTarget} />
        <Field label="Quanto você já tem? (R$)" value={saved} onChangeText={setSaved} />
        <Field label="Em quantos meses?" value={months} onChangeText={setMonths} />
      </View>
      {valid ? (
        <View style={s.card}>
          <Pic name="pig" />
          <Bar value={money(saved) / money(target)} color={C.green} />
          <H color={C.green}>
            {missing ? brl(Math.ceil(missing / +months) / 100) + ' por mês' : 'Meta atingida!'}
          </H>
          <Body>
            Faltam {brl(missing / 100)}. O cálculo divide a diferença pelo prazo, sem rendimentos, e arredonda
            para cima no centavo.
          </Body>
        </View>
      ) : (
        <T color={C.red}>Confira os valores e o prazo em meses inteiros.</T>
      )}
    </>
  );
}
export function Credit() {
  const { C, s } = useTheme();
  const [cash, setCash] = useState('180'),
    [price, setPrice] = useState('34'),
    [qty, setQty] = useState('6');
  const valid = money(cash) > 0 && money(price) > 0 && /^\d{1,3}$/.test(qty) && +qty > 0;
  const total = money(price) * +qty;
  const delta = Math.round((total - money(cash)) * 100) / 100;
  return (
    <>
      <H size={27}>Comparar crédito</H>
      <View style={s.card}>
        <Field label="À vista (R$)" value={cash} onChangeText={setCash} />
        <Field label="Valor da parcela (R$)" value={price} onChangeText={setPrice} />
        <Field label="Quantidade de parcelas" value={qty} onChangeText={setQty} />
      </View>
      {valid ? (
        <View style={s.card}>
          <Metric label="Total a prazo" value={brl(total)} />
          <H color={C.deep}>
            {delta === 0
              ? 'Mesmo preço total'
              : brl(Math.abs(delta)) + (delta > 0 ? ' a mais' : ' a menos') + ' a prazo'}
          </H>
          <Body>
            Consideramos parcelas iguais, sem entrada ou custos extras. Este cálculo compara a soma em reais.
            Confira também o CET e o impacto das parcelas sobre os próximos meses.
          </Body>
        </View>
      ) : (
        <T color={C.red}>Confira os valores e use uma quantidade inteira de parcelas.</T>
      )}
    </>
  );
}
export function Record({ typeKey = 'tesouro-selic', state, commit, go, original }) {
  const { C, s } = useTheme();
  const [form, setForm] = useState(
    original
      ? {
          typeKey: original.typeKey,
          input: String(original.originalAmount ?? original.amount).replace('.', ','),
          currency: original.wasConverted ? 'USD' : 'BRL',
          rate: original.wasConverted ? String(original.exchangeRate).replace('.', ',') : '',
        }
      : { typeKey, input: '', rate: '', currency: 'BRL' },
  );
  const [assist, setAssist] = useState(false),
    [text, setText] = useState(''),
    [notice, setNotice] = useState('');
  function change(patch) {
    setForm({ ...form, ...patch });
    setNotice('');
  }
  function read() {
    const r = analyzeOcrText(text);
    if (!r.amount || !r.matchedKeywords.length) {
      setNotice('Não identifiquei o valor e o tipo. Confira o exemplo ou preencha os campos.');
      return;
    }
    change({ input: String(r.amount).replace('.', ','), typeKey: r.typeKey, currency: r.currency });
    setNotice('Sugestão preenchida. Confira o tipo, a moeda e o valor antes de salvar.');
  }
  function save() {
    const next = register(state, form, new Date(), original?.id);
    if (!next) {
      setNotice('Use um valor positivo em centavos, até R$ 999.999.999, e informe o câmbio se necessário.');
      return;
    }
    commit(next);
    go('wallet', { saved: original ? 'edited' : 'new' }, true);
  }
  return (
    <>
      <H size={27}>{original ? 'Editar aporte fictício' : 'Aporte fictício'}</H>
      <Body>
        Teste com um exemplo inventado. O valor não altera seus pontos. Nenhum dinheiro será movimentado.
      </Body>
      <Tap onPress={() => setAssist(!assist)}>
        <T color={C.purple} weight="black">
          {assist ? 'Fechar assistente' : 'Preencher a partir de um texto de exemplo'}{' '}
          <Icon name={assist ? 'chevron-up' : 'chevron-down'} size={18} />
        </T>
      </Tap>
      {assist && (
        <View style={s.card}>
          <Field
            label="Use somente texto fictício"
            keyboardType="default"
            maxLength={280}
            multiline
            value={text}
            onChangeText={setText}
            placeholder="CDB de R$ 150,00"
          />
          <Button tone="light" onPress={read}>
            Ler exemplo
          </Button>
        </View>
      )}
      <View style={s.card}>
        <T weight="black">Tipo de investimento</T>
        <View style={s.wrap}>
          {Object.entries(INVESTMENT_TYPES).map(([k, t]) => (
            <Chip key={k} label={t.title} active={form.typeKey === k} onPress={() => change({ typeKey: k })} />
          ))}
        </View>
        <Body size={15}>{INVESTMENT_TYPES[form.typeKey].learning}</Body>
        <View style={s.row}>
          {['BRL', 'USD'].map((c) => (
            <Chip key={c} active={form.currency === c} label={c} onPress={() => change({ currency: c })} />
          ))}
        </View>
        <Field
          label={'Valor em ' + form.currency}
          testID="amount"
          placeholder="0,00"
          value={form.input}
          onChangeText={(input) => change({ input })}
        />
        {form.currency === 'USD' && (
          <Field
            label="Cotação hipotética de US$ 1 em reais"
            value={form.rate}
            onChangeText={(rate) => change({ rate })}
          />
        )}
      </View>
      {!!notice && <Body accessibilityLiveRegion="polite">{notice}</Body>}
      <Button icon="plus" testID="save-record" onPress={save}>
        Salvar na carteira de treino
      </Button>
    </>
  );
}
export function Wallet({ state, commit, go, saved }) {
  const { C, s } = useTheme();
  const [metric, setMetric] = useState('types'),
    [notice, setNotice] = useState(''),
    [limit, setLimit] = useState(10);
  const [removing, setRemoving] = useState(null),
    [removed, setRemoved] = useState(false);
  const data = useMemo(() => buildPortfolioAnalytics(state.history), [state.history]);
  const options = {
    types: 'Produtos',
    categories: 'Classes',
    risk: 'Risco',
    monthly: 'Mensal',
    timeline: 'Acumulado',
  };
  const rows =
    metric === 'timeline'
      ? data.timeline.slice(-12).map((t) => ({
          ...t,
          key: t.id,
          percentage: t.cumulativeAmount / data.totalAmount,
          amount: t.cumulativeAmount,
        }))
      : data[metric];
  async function download() {
    try {
      await share(buildCsv(state.history));
      commit({ ...state, meta: { ...state.meta, exportCount: state.meta.exportCount + 1 } });
      setNotice('CSV preparado.');
    } catch {
      setNotice('Não foi possível exportar. Confira o espaço disponível e tente de novo.');
    }
  }
  return (
    <>
      <H size={27}>Carteira de treino</H>
      {(saved || removed) && (
        <T weight="bold" color={C.green}>
          {removed
            ? 'Aporte fictício removido'
            : saved === 'edited'
              ? 'Aporte fictício atualizado'
              : 'Aporte fictício registrado! +' + state.history[0].xpGranted + ' XP'}
        </T>
      )}
      <View style={s.card}>
        <Body>Soma dos aportes fictícios</Body>
        <H size={29} color={C.deep}>
          {brl(data.totalAmount)}
        </H>
        <Body size={14}>Sem atualização de preços ou rendimentos.</Body>
        <Button icon="plus" testID="record" onPress={() => go('record')}>
          Simular aporte
        </Button>
      </View>
      {data.count > 0 && (
        <>
          <View style={s.card}>
            <View style={s.wrap}>
              {Object.entries(options).map(([k, label]) => (
                <Chip key={k} label={label} active={metric === k} onPress={() => setMetric(k)} />
              ))}
            </View>
            {rows.map((row) => (
              <View key={row.key} style={{ gap: 6 }}>
                <Metric label={metric === 'monthly' ? row.key : row.label} value={brl(row.amount)} />
                <Bar value={row.percentage} color={row.key === 'high' ? '#DD4968' : C.purple} />
              </View>
            ))}
            {metric === 'timeline' && (
              <Body size={14}>Saldo simulado após cada um dos últimos 12 aportes.</Body>
            )}
            {metric === 'risk' && (
              <Body size={14}>
                Faixas ilustrativas por tipo de ativo. O risco real depende do emissor, do prazo e de outros
                fatores.
              </Body>
            )}
            <Body size={14}>
              O maior grupo por produto representa {data.concentrationScore}% da carteira. Produtos diferentes
              podem ter riscos em comum.
            </Body>
          </View>
          <H>Histórico</H>
          {state.history.slice(0, limit).map((e, i) => (
            <View key={e.id} style={s.card}>
              <Metric label={e.typeTitle} value={brl(e.amount)} />
              <Body size={14}>
                {new Date(e.createdAt).toLocaleDateString('pt-BR')} • +{e.xpGranted} XP
                {e.wasConverted ? '  •  ' + brl(e.originalAmount, 'USD') + ' a ' + brl(e.exchangeRate) : ''}
              </Body>
              {removing === e.id ? (
                <>
                  <Body>
                    Excluir este aporte de treino e seus pontos? Os equipamentos já ganhos ficam na coleção.
                  </Body>
                  <Button
                    tone="red"
                    testID="remove-training"
                    onPress={() => {
                      commit({ ...state, history: state.history.filter((item) => item.id !== e.id) });
                      setRemoving(null);
                      setRemoved(true);
                      setNotice('');
                    }}
                  >
                    Sim, excluir
                  </Button>
                  <Button tone="light" onPress={() => setRemoving(null)}>
                    Cancelar
                  </Button>
                </>
              ) : (
                <View style={s.wrap}>
                  <Chip
                    testID={'training-edit-' + i}
                    label="Editar"
                    onPress={() => go('record', { original: e })}
                  />
                  <Chip testID={'training-delete-' + i} label="Excluir" onPress={() => setRemoving(e.id)} />
                </View>
              )}
            </View>
          ))}
          {data.count > limit && (
            <Button tone="light" onPress={() => setLimit(limit + 10)}>
              Ver mais
            </Button>
          )}
          <Button testID="csv" tone="light" icon="download-outline" onPress={download}>
            Exportar CSV
          </Button>
          {!!notice && <Body>{notice}</Body>}
        </>
      )}
    </>
  );
}
