/* EQUIPMALL V6 — financial wallet, verified destinations and guarded FedaPay payouts. */
(() => {
  const app = document.getElementById('app');
  if (!app) return;

  const el = (parent, tag, value) => {
    const node = document.createElement(tag);
    if (value !== undefined && value !== null) node.textContent = String(value);
    parent.append(node);
    return node;
  };
  const money = value => new Intl.NumberFormat('fr-FR', {
    style: 'currency', currency: 'XOF', maximumFractionDigits: 0
  }).format(Number(value || 0));
  const client = () => typeof eqmSupabase !== 'undefined' ? eqmSupabase : null;
  const statusText = {
    available: 'Disponible', held: 'En attente de livraison ou de délai de sécurité',
    requested: 'Demande envoyée', approved: 'Approuvé — en attente d’exécution',
    processing: 'Transfert en cours', paid: 'Payé', rejected: 'Rejeté',
    failed: 'Échec confirmé', under_review: 'Rapprochement manuel requis'
  };
  const verificationText = {
    pending: 'En attente de vérification administrative', verified: 'Identité vérifiée',
    rejected: 'Destination rejetée', suspended: 'Destination suspendue'
  };
  const countryNames = { TG: 'Togo', BJ: 'Bénin', CI: 'Côte d’Ivoire', BF: 'Burkina Faso', SN: 'Sénégal' };
  const methodNames = {
    moov_tg: 'Moov Money — Togo', togocel: 'TMoney — Togo',
    mtn_open: 'MTN Mobile Money — Bénin', moov: 'Moov Money — Bénin', sbin: 'Celtiis Cash — Bénin',
    mtn_ci: 'MTN Mobile Money — Côte d’Ivoire', moov_ci: 'Moov Money — Côte d’Ivoire',
    wave_ci: 'Wave — Côte d’Ivoire', orange_ci: 'Orange Money — Côte d’Ivoire',
    'orange-bf': 'Orange Money — Burkina Faso', moov_bf: 'Moov Money — Burkina Faso',
    wave_sn: 'Wave — Sénégal', orange_sn: 'Orange Money — Sénégal'
  };
  const say = (box, value) => {
    let status = box.querySelector(':scope > [role="status"]');
    if (!status) {
      status = el(box, 'p');
      status.setAttribute('role', 'status');
    }
    status.textContent = value;
  };
  const actionButton = (box, label, fn, className = 'btn btn-outline') => {
    const b = el(box, 'button', label);
    b.type = 'button';
    b.className = className;
    b.addEventListener('click', async () => {
      b.disabled = true;
      try { await fn(); }
      catch (error) { say(box, error?.message || 'Opération non confirmée. Réessayez.'); }
      finally { b.disabled = false; }
    });
    return b;
  };
  const textInput = (box, labelText, type = 'text') => {
    const label = el(box, 'label', labelText);
    const input = el(label, 'input');
    input.type = type;
    input.required = true;
    input.autocomplete = 'off';
    return input;
  };
  const textArea = (box, labelText) => {
    const label = el(box, 'label', labelText);
    const input = el(label, 'textarea');
    input.required = true;
    input.minLength = 5;
    input.maxLength = 500;
    input.rows = 3;
    return input;
  };
  const stableRequestKey = (storageKey, payload) => {
    const serialized = JSON.stringify(payload);
    try {
      const previous = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
      if (previous?.payload === serialized && previous?.key) return previous.key;
      const key = crypto.randomUUID();
      sessionStorage.setItem(storageKey, JSON.stringify({ payload: serialized, key }));
      return key;
    } catch {
      return crypto.randomUUID();
    }
  };
  const clearRequestKey = storageKey => {
    try { sessionStorage.removeItem(storageKey); } catch { /* private browsing */ }
  };
  async function invoke(c, functionName, body) {
    const { data, error } = await c.functions.invoke(functionName, { body });
    if (error) throw new Error(data?.error || error.message || 'Service indisponible.');
    if (data?.error) throw new Error(data.error);
    return data;
  }
  async function getSession(c) {
    const { data, error } = await c.auth.getSession();
    if (error) throw error;
    return data.session;
  }
  function signInForm(box, c) {
    const form = el(box, 'form');
    form.className = 'eqm-finance-signin';
    const label = el(form, 'label', 'Adresse e-mail de votre compte EQUIPMALL');
    const input = el(label, 'input');
    input.type = 'email'; input.required = true; input.autocomplete = 'email';
    const submit = el(form, 'button', 'Recevoir mon lien de connexion');
    submit.type = 'submit'; submit.className = 'btn btn-orange';
    form.addEventListener('submit', async event => {
      event.preventDefault(); submit.disabled = true;
      try {
        const { error } = await c.auth.signInWithOtp({
          email: input.value.trim(),
          options: { emailRedirectTo: location.origin + location.pathname + '#/wallet' }
        });
        say(form, error ? 'Envoi du lien impossible.' : 'Consultez votre messagerie pour ouvrir votre session.');
      } catch { say(form, 'Connexion momentanément indisponible.'); }
      finally { submit.disabled = false; }
    });
  }

  async function renderDestinationRegistration(box, c, destinations) {
    const panel = el(box, 'section');
    panel.className = 'eqm-finance-destinations';
    el(panel, 'h3', 'Mes moyens de reversement');
    el(panel, 'p', 'Enregistrez un compte mobile money à votre nom. Les coordonnées complètes sont chiffrées côté serveur et ne sont jamais affichées dans votre espace. La destination reste inutilisable avant vérification administrative et activation du mode de versement.');

    if (destinations.length) {
      for (const destination of destinations) {
        const card = el(panel, 'article');
        el(card, 'strong', destination.label || destination.rail || 'Destination');
        el(card, 'p', (countryNames[destination.country_code] || destination.country_code || '') + ' · ' + (methodNames[destination.provider_method_code] || destination.provider_method_code || destination.provider));
        el(card, 'p', 'Vérification : ' + (verificationText[destination.verification_status] || destination.verification_status));
        el(card, 'p', 'Utilisable : ' + (destination.enabled ? 'Oui' : 'Non — activation ou contrôle en attente'));
      }
    } else {
      el(panel, 'p', 'Aucune destination enregistrée.');
    }

    const form = el(panel, 'form');
    form.className = 'eqm-finance-destination-form';
    el(form, 'h4', 'Ajouter une destination FedaPay');
    const countryLabel = el(form, 'label', 'Pays du compte mobile money');
    const country = el(countryLabel, 'select');
    country.required = true;
    for (const code of ['TG', 'BJ', 'CI', 'BF', 'SN']) {
      const option = el(country, 'option', countryNames[code]);
      option.value = code;
    }
    const methodLabel = el(form, 'label', 'Réseau mobile money');
    const method = el(methodLabel, 'select');
    method.required = true;
    const firstName = textInput(form, 'Prénom du titulaire');
    firstName.maxLength = 80;
    const lastName = textInput(form, 'Nom du titulaire');
    lastName.maxLength = 80;
    const email = textInput(form, 'Adresse e-mail du titulaire', 'email');
    email.maxLength = 254;
    const phone = textInput(form, 'Numéro du titulaire au format international (+228...)', 'tel');
    phone.placeholder = '+22890000000';
    phone.pattern = '^\\+[1-9][0-9]{7,14}$';
    phone.maxLength = 16;
    const info = el(form, 'p', 'La vérification du titulaire est effectuée par l’administration. Aucun reversement ne sera envoyé à une destination non vérifiée.');
    info.className = 'eqm-finance-note';
    const submit = el(form, 'button', 'Enregistrer la destination de reversement');
    submit.type = 'submit'; submit.className = 'btn btn-orange';

    const loadMethods = async () => {
      method.replaceChildren();
      const loading = el(method, 'option', 'Chargement des réseaux…');
      loading.value = '';
      method.disabled = true;
      try {
        const result = await invoke(c, 'eqm-payout-destinations', { action: 'methods', market_code: country.value });
        method.replaceChildren();
        const rows = Array.isArray(result?.methods) ? result.methods : [];
        if (!rows.length) {
          const empty = el(method, 'option', 'Aucun mode FedaPay configuré');
          empty.value = '';
          submit.disabled = true;
          say(form, 'Aucun mode de versement FedaPay n’est documenté pour ce pays dans la configuration actuelle.');
        } else {
          submit.disabled = false;
        }
        for (const row of rows) {
          const label = methodNames[row.provider_method_code] || row.notes || row.provider_method_code;
          const suffix = row.available_for_payout ? ' — disponible après validation' : ' — activation FedaPay en attente';
          const option = el(method, 'option', label + suffix);
          option.value = row.provider_method_code;
        }
      } catch (error) {
        method.replaceChildren();
        const failed = el(method, 'option', 'Chargement impossible');
        failed.value = '';
        submit.disabled = true;
        say(form, error.message || 'Impossible de charger les modes de versement.');
      } finally {
        method.disabled = false;
      }
    };
    country.addEventListener('change', () => loadMethods().catch(() => {}));
    await loadMethods();
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      submit.disabled = true;
      try {
        const result = await invoke(c, 'eqm-payout-destinations', {
          action: 'register', market_code: country.value, provider_method_code: method.value,
          beneficiary: {
            first_name: firstName.value.trim(), last_name: lastName.value.trim(),
            email: email.value.trim(), phone_number: phone.value.trim()
          }
        });
        say(form, result?.idempotent
          ? 'Cette destination est déjà enregistrée.'
          : 'Destination enregistrée. Elle est en attente de vérification administrative.');
        await refresh(box, c);
      } catch (error) {
        say(form, error.message || 'Enregistrement impossible.');
      } finally { submit.disabled = false; }
    });
  }

  async function renderUserSettlements(box, c) {
    el(box, 'h2', 'Mes revenus et reversements');
    const { data, error } = await c.rpc('eqm_v6_my_settlements');
    if (error) throw new Error('Impossible de charger vos soldes et destinations de reversement.');
    const destinations = Array.isArray(data?.destinations) ? data.destinations : [];
    const lines = Array.isArray(data?.lines) ? data.lines : [];
    await renderDestinationRegistration(box, c, destinations);

    const section = el(box, 'section');
    section.className = 'eqm-finance-settlement-lines';
    el(section, 'h3', 'Revenus disponibles et historique');
    if (!lines.length) {
      el(section, 'p', 'Aucun revenu disponible à reverser pour le moment.');
      return;
    }
    const usableDestinations = destinations.filter(d => d.enabled === true && d.verification_status === 'verified');
    for (const line of lines) {
      const card = el(section, 'article');
      el(card, 'h4', 'Commande ' + String(line.order || '').slice(0, 8).toUpperCase());
      el(card, 'p', (line.role === 'earn' ? 'Commission partenaire' : 'Vente') + ' · ' + money(line.amount_xof));
      el(card, 'p', 'Statut : ' + (statusText[line.status] || line.status || 'À vérifier'));
      if (line.request) el(card, 'p', 'Référence de demande : ' + line.request);
      if (line.provider_status) el(card, 'p', 'Statut prestataire : ' + line.provider_status);

      const canRequest = ['available', 'failed', 'rejected'].includes(line.status) && Number(line.amount_xof) > 0;
      if (!canRequest) continue;
      if (!usableDestinations.length) {
        el(card, 'p', 'Aucune destination vérifiée et activée. Enregistrez-en une ou attendez la validation administrative.');
        continue;
      }
      const label = el(card, 'label', 'Destination de reversement');
      const select = el(label, 'select');
      select.required = true;
      for (const destination of usableDestinations) {
        const option = el(select, 'option', `${destination.label || destination.rail} (${countryNames[destination.country_code] || destination.country_code})`);
        option.value = destination.id;
      }
      actionButton(card, line.request ? 'Créer une nouvelle demande après l’échec' : 'Demander le reversement', async () => {
        if (!select.reportValidity()) return;
        const { data: requestId, error: requestError } = await c.rpc('eqm_v6_request_settlement', {
          p_order: line.order, p_role: line.role, p_destination: select.value
        });
        if (requestError) throw new Error(requestError.message || 'Demande de reversement refusée.');
        say(card, 'Demande enregistrée : ' + requestId + '. Elle doit être contrôlée par l’administration.');
        await refresh(box, c);
      }, 'btn btn-orange');
    }
  }

  async function destinationReviewQueue(box, c) {
    el(box, 'h3', 'Vérification des destinations de reversement');
    el(box, 'p', 'Contrôlez le titulaire et le numéro auprès du bénéficiaire avant de valider. Cette étape est une vérification administrative, pas une vérification OTP automatique.');
    const result = await invoke(c, 'eqm-payout-destinations', { action: 'admin_list', status: 'pending' });
    const rows = Array.isArray(result?.destinations) ? result.destinations : [];
    if (!rows.length) { el(box, 'p', 'Aucune destination en attente.'); return; }
    for (const destination of rows) {
      const card = el(box, 'article');
      el(card, 'h4', destination.display_label || 'Destination FedaPay');
      const person = destination.beneficiary || {};
      el(card, 'p', `${person.first_name || ''} ${person.last_name || ''} · ${person.phone_number || ''}`);
      el(card, 'p', person.email || '');
      el(card, 'p', `${countryNames[destination.country_code] || destination.country_code} · ${methodNames[destination.provider_method_code] || destination.provider_method_code}`);
      el(card, 'p', 'Compte utilisateur : ' + destination.owner_id);
      const reason = textArea(card, 'Compte rendu de vérification (obligatoire)');
      actionButton(card, 'Valider après contrôle', async () => {
        if (!reason.reportValidity()) return;
        if (!confirm('Confirmez-vous avoir vérifié l’identité du titulaire et le numéro auprès du bénéficiaire ?')) return;
        const reviewPayload = { destination_id: destination.id, action: 'verify', reason: reason.value.trim() };
        const keyName = `eqm-destination-review:${destination.id}:verify`;
        const requestKey = stableRequestKey(keyName, reviewPayload);
        const result = await invoke(c, 'eqm-payout-destinations', {
          action: 'review', destination_id: destination.id, review_action: 'verify',
          reason: reason.value.trim(), request_key: requestKey
        });
        clearRequestKey(keyName);
        say(card, result?.enabled ? 'Destination vérifiée et activée pour le mode configuré.' : 'Identité vérifiée. Le mode de versement reste en attente d’activation fournisseur.');
        await refresh(box, c);
      }, 'btn btn-orange');
      actionButton(card, 'Rejeter', async () => {
        if (!reason.reportValidity()) return;
        if (!confirm('Confirmer le rejet de cette destination ?')) return;
        const reviewPayload = { destination_id: destination.id, action: 'reject', reason: reason.value.trim() };
        const keyName = `eqm-destination-review:${destination.id}:reject`;
        const requestKey = stableRequestKey(keyName, reviewPayload);
        await invoke(c, 'eqm-payout-destinations', {
          action: 'review', destination_id: destination.id, review_action: 'reject',
          reason: reason.value.trim(), request_key: requestKey
        });
        clearRequestKey(keyName);
        say(card, 'Destination rejetée.');
        await refresh(box, c);
      });
    }
  }

  async function providerMethodAdmin(box, c) {
    el(box, 'h3', 'Configuration des moyens de paiement et de reversement');
    el(box, 'p', 'Ne passez un moyen en sandbox, test ou production qu’après avoir configuré les clés serveur et obtenu la confirmation du fournisseur. La référence d’activation est conservée dans le journal d’audit.');
    const flowLabel = el(box, 'label', 'Opération');
    const flow = el(flowLabel, 'select');
    for (const [value, label] of [['payin', 'Encaissement client'], ['payout', 'Reversement vendeur / affilié']]) {
      const option = el(flow, 'option', label); option.value = value;
    }
    const methodLabel = el(box, 'label', 'Pays et méthode');
    const method = el(methodLabel, 'select');
    const statusLabel = el(box, 'label', 'Nouveau statut');
    const status = el(statusLabel, 'select');
    for (const value of ['planned', 'sandbox', 'testing', 'active', 'paused', 'retired']) {
      const option = el(status, 'option', value); option.value = value;
    }
    const activation = textInput(box, 'Référence d’activation / ticket fournisseur (obligatoire pour sandbox, test ou actif)');
    const reason = textArea(box, 'Motif de la modification');
    const current = el(box, 'p', 'Chargement des méthodes…');
    let methods = [];
    const load = async () => {
      const { data, error } = await c.rpc('eqm_v6_admin_list_provider_methods', { p_flow: flow.value });
      if (error) throw new Error('Liste des méthodes fournisseur inaccessible.');
      methods = Array.isArray(data) ? data : [];
      method.replaceChildren();
      for (const item of methods) {
        const labelText = `${countryNames[item.market_code] || item.market_code} · ${methodNames[item.method_code] || item.method_code} · ${item.integration_status}`;
        const option = el(method, 'option', labelText);
        option.value = item.market_code + '|' + item.method_code;
      }
      current.textContent = methods.length ? 'Méthodes configurées : ' + methods.length : 'Aucune méthode dans cette liste.';
    };
    flow.addEventListener('change', () => load().catch(error => say(box, error.message)));
    status.addEventListener('change', () => {
      activation.required = ['sandbox', 'testing', 'active'].includes(status.value);
    });
    activation.required = false;
    await load();
    actionButton(box, 'Enregistrer la configuration fournisseur', async () => {
      if (!method.value) throw new Error('Sélectionnez une méthode.');
      activation.required = ['sandbox', 'testing', 'active'].includes(status.value);
      if (!reason.reportValidity() || !activation.reportValidity()) return;
      const [marketCode, methodCode] = method.value.split('|');
      const payload = { flow: flow.value, marketCode, methodCode, status: status.value, activation: activation.value.trim(), reason: reason.value.trim() };
      const keyName = `eqm-provider-method:${flow.value}:${marketCode}:${methodCode}`;
      const requestKey = stableRequestKey(keyName, payload);
      const { data, error } = await c.rpc('eqm_v6_admin_set_provider_method_status', {
        p_flow: flow.value, p_market_code: marketCode, p_method_code: methodCode,
        p_status: status.value, p_activation_reference: activation.value.trim() || null,
        p_reason: reason.value.trim(), p_request_key: requestKey
      });
      if (error) throw new Error(error.message || 'Modification de méthode refusée.');
      clearRequestKey(keyName);
      say(box, `Statut modifié : ${data?.from_status} → ${data?.to_status}.`);
      await load();
    }, 'btn btn-orange');
  }

  async function payoutQueue(box, c) {
    el(box, 'h3', 'Demandes de reversement à traiter');
    const { data, error } = await c.from('eqm_v6_payout_requests')
      .select('id,seller_user_id,amount_minor,currency_code,destination_type,status,provider_name,provider_environment,provider_status,provider_reference,provider_error_summary,approved_by_user_id,failure_reason,created_at')
      .order('created_at', { ascending: false }).limit(50);
    if (error) throw new Error('File de reversements inaccessible.');
    const rows = data || [];
    if (!rows.length) { el(box, 'p', 'Aucune demande enregistrée.'); return; }

    for (const payout of rows) {
      const card = el(box, 'article');
      el(card, 'h4', 'Demande ' + payout.id.slice(0, 8).toUpperCase());
      el(card, 'p', `${money(payout.amount_minor)} · ${payout.destination_type} · ${payout.status}`);
      el(card, 'p', 'Prestataire : ' + (payout.provider_name || 'Traitement manuel'));
      el(card, 'p', 'Bénéficiaire : ' + payout.seller_user_id);
      if (payout.approved_by_user_id) el(card, 'p', 'Approuvé par : ' + payout.approved_by_user_id);
      if (payout.provider_environment) el(card, 'p', 'Environnement : ' + payout.provider_environment);
      if (payout.provider_status) el(card, 'p', 'Statut FedaPay : ' + payout.provider_status);
      if (payout.provider_reference) el(card, 'p', 'Référence externe : ' + payout.provider_reference);
      if (payout.provider_error_summary) el(card, 'p', 'Détail de rapprochement : ' + payout.provider_error_summary);
      if (payout.failure_reason) el(card, 'p', 'Motif : ' + payout.failure_reason);

      const runAction = async (action, reference, reason) => {
        const payload = { action, reference: reference || null, reason: reason || null };
        const keyName = `eqm-finance-payout:${payout.id}:${action}`;
        const requestKey = stableRequestKey(keyName, payload);
        const { data: result, error: rpcError } = await c.rpc('eqm_v6_admin_review_payout', {
          p_request_id: payout.id, p_action: action, p_provider_reference: reference || null,
          p_reason: reason || null, p_request_key: requestKey
        });
        if (rpcError) throw new Error(rpcError.message || 'Action administrative refusée.');
        clearRequestKey(keyName);
        say(card, `Statut mis à jour : ${result?.status || 'confirmé'}.`);
        await refresh(box, c);
      };

      if (payout.status === 'requested') {
        actionButton(card, 'Approuver', () => runAction('approve'));
        const reason = textArea(card, 'Motif obligatoire en cas de rejet');
        actionButton(card, 'Rejeter la demande', () => {
          if (!reason.reportValidity()) return;
          if (!confirm('Confirmer le rejet de cette demande de reversement ?')) return;
          return runAction('reject', null, reason.value.trim());
        });
      } else if (payout.provider_name === 'fedapay') {
        if (['approved', 'processing'].includes(payout.status)) {
          if (payout.status === 'approved') {
            actionButton(card, 'Exécuter / reprendre le versement FedaPay', async () => {
              if (!confirm('Confirmer l’envoi du versement approuvé vers FedaPay ? Un second administrateur est obligatoire.')) return;
              const result = await invoke(c, 'eqm-fedapay-payout', { action: 'execute', request_id: payout.id });
              say(card, 'Statut FedaPay : ' + (result?.provider_status || 'à rapprocher') + ' · Demande : ' + (result?.request_status || payout.status));
              await refresh(box, c);
            }, 'btn btn-orange');
          }
          actionButton(card, 'Actualiser le statut FedaPay', async () => {
            const result = await invoke(c, 'eqm-fedapay-payout', { action: 'refresh', request_id: payout.id });
            say(card, 'Statut prestataire confirmé : ' + (result?.provider_status || 'à rapprocher'));
            await refresh(box, c);
          });
        } else if (['paid', 'failed'].includes(payout.status)) {
          actionButton(card, 'Vérifier une dernière fois le statut FedaPay', async () => {
            const result = await invoke(c, 'eqm-fedapay-payout', { action: 'refresh', request_id: payout.id });
            say(card, 'Statut prestataire : ' + (result?.provider_status || payout.provider_status));
            await refresh(box, c);
          });
        }
        if (['approved', 'processing'].includes(payout.status) && ['unknown', 'creating'].includes(payout.provider_status)) {
          const providerId = textInput(card, 'ID du dépôt FedaPay à rapprocher manuellement');
          actionButton(card, 'Lier la référence vérifiée', async () => {
            if (!providerId.reportValidity()) return;
            if (!confirm('Vérifiez dans le tableau de bord FedaPay que le montant, la devise, le mode et la description correspondent exactement à cette demande.')) return;
            const result = await invoke(c, 'eqm-fedapay-payout', {
              action: 'link_reference', request_id: payout.id, provider_payout_id: providerId.value.trim()
            });
            say(card, 'Référence rapprochée : ' + (result?.provider_reference || 'confirmée'));
            await refresh(box, c);
          });
        }
      } else if (payout.status === 'approved') {
        const reference = textInput(card, 'Référence du transfert externe');
        actionButton(card, 'Enregistrer le démarrage du transfert', () => {
          if (!reference.reportValidity() || reference.value.trim().length < 3) return;
          return runAction('start', reference.value.trim());
        });
      } else if (payout.status === 'processing') {
        actionButton(card, 'Confirmer le paiement effectué', () => {
          if (!confirm('Confirmez-vous que le transfert externe est exécuté et vérifié ? Cette action comptabilise le reversement comme payé.')) return;
          return runAction('complete');
        }, 'btn btn-orange');
        const reason = textArea(card, 'Motif obligatoire en cas d’échec');
        actionButton(card, 'Déclarer un échec', () => {
          if (!reason.reportValidity()) return;
          if (!confirm('Confirmer l’échec du transfert ?')) return;
          return runAction('fail', null, reason.value.trim());
        });
      }
    }
  }

  async function refundQueue(box, c) {
    el(box, 'h3', 'Remboursements partiels à rapprocher');
    const { data, error } = await c.rpc('eqm_v6_admin_refund_queue');
    if (error) throw new Error('File de remboursements inaccessible.');
    const rows = Array.isArray(data) ? data : [];
    if (!rows.length) { el(box, 'p', 'Aucun remboursement en attente de rapprochement.'); return; }
    for (const refund of rows) {
      const card = el(box, 'article');
      el(card, 'h4', 'Commande ' + (refund.order_number || refund.order_id));
      el(card, 'p', 'Versement FedaPay : ' + money(refund.amount_minor));
      el(card, 'p', 'Déjà rapproché : ' + money(refund.already_refunded_minor));
      el(card, 'p', 'Référence : ' + refund.provider_reference);
      const already = Number(refund.already_refunded_minor || 0);
      const maximum = Number(refund.maximum_refundable_minor || refund.amount_minor);
      const amount = textInput(card, 'Montant cumulé remboursé confirmé par FedaPay (XOF)', 'number');
      amount.min = String(Math.max(1, already)); amount.max = String(maximum); amount.step = '1';
      const reason = textArea(card, 'Justification et référence de vérification');
      actionButton(card, 'Valider le rapprochement du remboursement', async () => {
        if (!amount.reportValidity() || !reason.reportValidity()) return;
        const cumulative = Number(amount.value);
        if (!Number.isSafeInteger(cumulative) || cumulative < already || cumulative > maximum) {
          throw new Error('Le montant cumulé doit être compris entre le montant déjà rapproché et le montant initial.');
        }
        const delta = cumulative - already;
        if (!confirm(`Confirmer un remboursement cumulé de ${money(cumulative)} ? Nouveau montant à comptabiliser : ${money(delta)}.`)) return;
        const payload = { cumulative, reason: reason.value.trim() };
        const keyName = `eqm-finance-refund:${refund.intent_id}`;
        const requestKey = stableRequestKey(keyName, payload);
        const { data: result, error: rpcError } = await c.rpc('eqm_v6_admin_resolve_refund', {
          p_intent_id: refund.intent_id, p_cumulative_refunded_minor: cumulative,
          p_reason: reason.value.trim(), p_request_key: requestKey
        });
        if (rpcError) throw new Error(rpcError.message || 'Rapprochement du remboursement refusé.');
        clearRequestKey(keyName);
        say(card, `Remboursement rapproché : ${money(result?.delta_refunded_minor || 0)}.`);
        await refresh(box, c);
      }, 'btn btn-orange');
    }
  }

  async function renderAdmin(box, c) {
    const { data: isAdmin, error } = await c.rpc('eqm_is_platform_admin');
    if (error || isAdmin !== true) return;
    const panel = el(box, 'section');
    panel.className = 'eqm-finance-admin';
    el(panel, 'h2', 'Administration financière');
    el(panel, 'p', 'Les encaissements et reversements FedaPay sont exécutés côté serveur. Les validations de destinations, les décisions administratives et les rapprochements restent journalisés. L’exécution réelle demeure bloquée tant que FedaPay n’a pas activé les versements et que les clés serveur ne sont pas configurées.');
    const config = el(panel, 'section'); config.className = 'eqm-finance-admin-group';
    const destinations = el(panel, 'section'); destinations.className = 'eqm-finance-admin-group';
    const payouts = el(panel, 'section'); payouts.className = 'eqm-finance-admin-group';
    const refunds = el(panel, 'section'); refunds.className = 'eqm-finance-admin-group';
    const safeSection = async (target, task, message) => {
      try { await task(target, c); }
      catch (error) { el(target, 'p', message + ' ' + (error?.message || 'Service indisponible.')); }
    };
    await safeSection(config, providerMethodAdmin, 'Configuration des moyens indisponible.');
    await safeSection(destinations, destinationReviewQueue, 'File de vérification des destinations indisponible.');
    await safeSection(payouts, payoutQueue, 'File de reversements indisponible.');
    await safeSection(refunds, refundQueue, 'File de remboursements indisponible.');
  }

  async function refresh(box, c) {
    const container = box.parentElement;
    if (!container) return;
    box.remove();
    await mount(container, c, true);
  }

  async function mount(existingContainer, existingClient, force = false) {
    const route = location.hash.replace(/^#\/?/, '').split(/[/?]/)[0];
    const current = app.querySelector(':scope [data-eqm-finance-v6]');
    if (route !== 'wallet') { current?.remove(); return; }
    const container = existingContainer || app.querySelector('main .wrap') || app.querySelector('main');
    if (!container) return;
    if (current && !force) return;
    current?.remove();
    const box = el(container, 'section');
    box.dataset.eqmFinanceV6 = 'wallet';
    box.className = 'eqm-finance-v6';
    const c = existingClient || client();
    if (!c) { say(box, 'Service financier momentanément indisponible.'); return; }
    try {
      const session = await getSession(c);
      if (!session) { el(box, 'h2', 'Revenus et reversements EQUIPMALL'); signInForm(box, c); return; }
      await renderUserSettlements(box, c);
      await renderAdmin(box, c);
    } catch (error) {
      say(box, error?.message || 'Impossible de charger les informations financières.');
    }
  }

  const observer = new MutationObserver(() => {
    if (location.hash.replace(/^#\/?/, '').split(/[/?]/)[0] === 'wallet' && !app.querySelector('[data-eqm-finance-v6]')) {
      mount().catch(() => {});
    }
  });
  observer.observe(app, { childList: true, subtree: true });
  window.addEventListener('hashchange', () => mount().catch(() => {}));
  mount().catch(() => {});
})();
