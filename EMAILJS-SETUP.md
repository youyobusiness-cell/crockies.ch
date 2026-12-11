# E-mails de commande Crockies

Le service Gmail EmailJS est connecté, le modèle de notification et le modèle d'accusé de réception sont créés et liés, et les trois variables Actions ont été ajoutées au dépôt. Le déploiement du code est l'étape suivante. Aucun e-mail de commande réel n'a encore été envoyé pour tester le parcours.

## 1. Créer le compte EmailJS et relier la boîte Crockies

1. Le service Gmail de `contact.crockies@gmail.com` est connecté. Son identifiant est `service_p8qdehu`.
2. Le modèle de notification `Crockies - Notification commande` est créé. Son identifiant est `template_jcdjiaf`.
3. Le modèle `Crockies - Accusé de réception` est créé et lié au modèle de notification. Son identifiant est `template_7l8l2j4`.

EmailJS recommande les services de messagerie transactionnelle pour un usage de production ; un compte de messagerie personnel convient surtout au développement ou aux très faibles volumes. Vérifier les limites du compte Gmail et d'EmailJS avant la mise en service.

## 2. Créer le modèle de notification destiné à Crockies

Dans **Email Templates**, créer un modèle, par exemple `Crockies - nouvelle demande`.

- **To Email / destinataire :** `contact.crockies@gmail.com` (fixe, ne pas le rendre modifiable par le formulaire).
- **Reply To / réponse à :** `{{customer_email}}`.
- **Subject / objet :** `Nouvelle demande de commande - Crockies`.
- **Contenu :** inclure les champs ci-dessous afin que l'équipe reçoive les coordonnées et le détail de la demande.

```text
Nouvelle demande de commande Crockies

Client : {{customer_name}}
E-mail : {{customer_email}}
Téléphone : {{customer_phone}}

Produits et quantités :
{{order_details}}

Total : {{order_total}}
Lieu de retrait : {{pickup_location}}
Date souhaitée : {{pickup_date}}
Heure souhaitée : {{pickup_time}}
```

Enregistrer le modèle. Le `template_id` de ce modèle sera utilisé dans le dépôt GitHub.

## 3. Créer et lier l'accusé de réception

1. Créer un second modèle, par exemple `Crockies - réception de demande`.
2. Définir **To Email / destinataire** à `{{customer_email}}`.
3. Utiliser un objet comme `Nous avons reçu votre demande - Crockies` et un message qui confirme uniquement la réception, par exemple :

```text
Bonjour {{customer_name}},

Nous avons bien reçu votre demande de commande :
{{order_details}}

Total indicatif : {{order_total}}
Lieu souhaité : {{pickup_location}}
Date et heure souhaitées : {{pickup_date}} à {{pickup_time}}

{{cancellation_notice}}

Cet e-mail confirme la réception de votre demande, pas la disponibilité des produits ni le rendez-vous. L'équipe Crockies vous répondra pour confirmer la date et l'heure de retrait.

Merci,
L'équipe Crockies
```

4. Rouvrir le modèle de notification, aller dans l'onglet **Auto-Reply** ou **Linked Template**, choisir le modèle d'accusé de réception, puis enregistrer.

Le modèle principal doit rester celui de notification Crockies. L'accusé lié utilise les mêmes paramètres du formulaire. L'envoi lié consomme une requête supplémentaire dans le quota EmailJS.

## 4. Limiter les abus

Dans les réglages EmailJS du service ou du compte, configurer si disponible :

- l'autorisation d'origine pour `https://crockies.ch` ; ajouter aussi `https://www.crockies.ch` ou l'origine GitHub Pages réellement utilisée si le site y est accessible ;
- une limite de requêtes par adresse IP adaptée au faible volume du site ;
- toute protection anti-abus proposée par le compte.

La clé publique EmailJS est prévue pour être utilisée côté navigateur. Elle sera visible dans le JavaScript compilé du site. Ne jamais exposer une clé privée, un mot de passe ou un jeton Gmail dans le code ou dans une variable `VITE_*`.

## 5. Ajouter les trois variables au dépôt GitHub

Ouvrir [les variables Actions du dépôt Crockies](https://github.com/youyobusiness-cell/crockies.ch/settings/variables/actions). Dans **Settings → Secrets and variables → Actions → Variables**, créer les variables suivantes. Pour chacune, cliquer sur **New repository variable**, saisir le nom et la valeur fournie par EmailJS, puis cliquer sur **Add variable**.

| Nom de variable GitHub | Valeur à copier depuis EmailJS |
| --- | --- |
| `VITE_EMAILJS_SERVICE_ID` | Identifiant du service Gmail ajouté à l'étape 1 |
| `VITE_EMAILJS_TEMPLATE_ID` | Identifiant du modèle de notification créé à l'étape 2 |
| `VITE_EMAILJS_PUBLIC_KEY` | Clé publique affichée dans les paramètres du compte EmailJS |

Ces trois valeurs sont des identifiants publics utilisés à la compilation. Ne pas ajouter de clé privée. Les variables du dépôt sont visibles aux collaborateurs qui peuvent les utiliser dans les workflows.

## 6. Relancer le déploiement et tester

1. Publier sur `main` les fichiers relus et nécessaires au site. Le workflow `.github/workflows/deploy.yml` lit les variables avec `vars.*` et se lance à chaque mise à jour de `main`.
2. Dans **Actions → Deploy**, attendre que la compilation et le déploiement soient terminés avec succès.
3. Pour le test réel, utiliser une adresse e-mail de test que l'équipe peut consulter. Vérifier la notification Crockies, l'accusé de réception, les détails de commande et la mention que le retrait reste à confirmer.
4. Ne pas annoncer l'envoi automatique comme testé avant d'avoir vérifié les deux e-mails. En cas d'échec, vérifier les identifiants, les modèles liés, les adresses autorisées et l'historique EmailJS. Le formulaire propose un e-mail prérempli comme solution de repli.

Ne pas annoncer l'envoi automatique comme actif avant d'avoir vérifié ce test réel.
