package ba.fijuljanin.grupnaporuka;

import android.content.Context;

import java.util.ArrayList;

/**
 * Šabloni čestitki. {IME} se pri slanju zamijeni imenom kontakta
 * (ako ime nije upisano, piše "prijatelju").
 */
class Templates {

    static final String MINE = "⭐ Moji šabloni";

    static final String[] CATS = {
            "🌙 Ramazanski bajram",
            "🐑 Kurban-bajram",
            "🌙 Hidžretska nova godina",
            "📿 Ašura (10. muharrem)",
            "🕌 Džuma mubarek",
            "🌙 Ramazan (dobrodošlica)",
            "🍽️ Iftar (poziv)",
            "✨ Lejletul-kadr",
            "🌹 Mevlud (rođenje Poslanika)",
            "⭐ Lejletul-miradž",
            "🤲 Lejletul-berat",
            "🕋 Hadž / hadžiluk",
            "👶 Rođenje djeteta",
            "💍 Vjenčanje / nikah",
            "🤍 Saučešće",
            "💚 Ozdravljenje / podrška",
            "📣 Poziv džematu / obavijest",
    };

    static final String[][] TEXTS = {
            // Ramazanski bajram
            {
                    "Selam alejkum, {IME}! Bajram šerif mubarek olsun! Neka Allah, dž.š., primi naš post, namaze i dove, te nam podari zdravlje, mir i berićet u svakom domu. Bajram-barećula!",
                    "Ramazanski bajram mubarek olsun, {IME}! Neka ti ovaj blagoslovljeni dan donese radost, smiraj u srcu i zdravlje tebi i cijeloj tvojoj porodici. Selam svima u kući!",
                    "Bajram mubarek olsun, {IME}! 🌙 Svako dobro i Allahov mir tebi i tvojima.",
                    "Čestitam Vam Ramazanski bajram. Neka Allah primi hajrove učinjene u mjesecu ramazanu, oprosti nam grijehe i sačuva nas u zdravlju i slozi. Bajram šerif mubarek olsun! 🌙",
                    "عيد مبارك! Taqabbalallahu minna wa minkum, {IME}: neka Allah primi od nas i od vas. Bajram mubarek olsun! 🤲",
                    "Iako smo daleko jedni od drugih, u mislima i dovama smo zajedno. Bajram mubarek olsun, {IME}! Svako dobro tebi i tvojoj porodici. 🌙",
                    "Dragi moji, nakon mjeseca posta, dova i dobrih djela, dočekujemo Bajram. Neka nam Allah podari da ga dočekamo u zdravlju i da nam i naredni budu u radosti. Bajram-barećula! 🕌"
            },
            // Kurban-bajram
            {
                    "Selam alejkum, {IME}! Kurban-bajram mubarek olsun! Neka Allah primi naše kurbane i dove, te nam podari zdravlje, mir i berićet. Bajram-barećula!",
                    "Čestitam Kurban-bajram tebi i tvojoj porodici, {IME}. Neka kurban bude primljen, a Allahova milost i dobrota neka prate vas sve dane života. 🕌",
                    "Bajram šerif mubarek olsun! U danima kurbana podijelimo radost sa komšijama, rodbinom i potrebnima. Taqabbalallahu minna wa minkum! 🤲",
                    "Kurban-bajram mubarek olsun, {IME}! 🌙🤲",
                    "Neka Allah primi hadž hadžijama, a nama podari da ga jednog dana obavimo. Kurban-bajram mubarek olsun, {IME}!",
                    "عيد أضحى مبارك! Kurban-bajram mubarek olsun. Neka nam Allah primi kurbane i dove i sačuva nas u imanu i slozi. 🌙",
                    "Iz daleka Vam šaljem iskrene čestitke za Kurban-bajram. Neka Vas Allah obaspe zdravljem i berićetom, a naše dove neka nas spoje. Bajram-barećula!"
            },
            // Hidžretska nova godina
            {
                    "Selam alejkum, {IME}! Čestitam početak nove hidžretske godine. Neka nam nova godina bude godina zdravlja, mira, imana i berićeta. Neka Allah primi naša dobra djela i oprosti nam grijehe. 🌙",
                    "Sretna nova hidžretska godina! 🌙 Neka nam Allah, dž.š., podari ljepše i bolje dane, a srcima smiraj i ljubav prema dobru.",
                    "Hidžretska nova godina mubarek olsun, {IME}! Hidžra nas podsjeća na vjeru, strpljenje i oslanjanje na Allaha. Neka nam nova godina donese sve najbolje.",
                    "Nova hidžretska godina mubarek olsun! 🌙🤲",
                    "كل عام وأنتم بخير! Kullu 'amin wa entum bi-hajr, {IME}. Neka Vam nova hidžretska godina bude puna hajra i berićeta.",
                    "Sa početkom nove hidžretske godine, neka nam Allah podari tevbu, ustrajnost u dobru i sretan život na ovom i budućem svijetu. Mubarek olsun, {IME}! 🕌",
                    "Dragi {IME}, u novoj hidžretskoj godini želim ti zdravlje, porodični mir i obilje berićeta. Neka nam svima Allah olakša sve poteškoće. Hairli godina!"
            },
            // Ašura
            {
                    "Selam alejkum, {IME}! Podsjećam te da je pohvalno postiti 9. i 10. dan mjeseca muharrema (Ašura). Neka Allah primi naš post i oprosti nam grijehe. 🌙",
                    "Ašura mubarek olsun! Neka nam Allah primi post i dove ovog blagoslovljenog dana i podari nam zdravlje i mir. 🤲",
                    "Dragi {IME}, sutra je Ašura. Ne zaboravi nijjet za post. Neka Allah primi od nas i od tebe!"
            },
            // Džuma mubarek
            {
                    "Džuma mubarek olsun, {IME}! 🕌 Neka Allah primi naše dove i ibadete i podari nam sve dobro.",
                    "Hairli džuma, {IME}! Neka ti ovaj blagoslovljeni dan donese smiraj u srcu, zdravlje i berićet. Ne zaboravi na salavate i suru Kehf. 🤲",
                    "Selam alejkum! Džuma mubarek olsun. Neka nam Allah olakša sve što nas muči i primi naše dove. 🌹",
                    "Džuma mubarek olsun! 🕌"
            },
            // Ramazan (dobrodošlica)
            {
                    "Selam alejkum, {IME}! Ramazan šerif mubarek olsun! Neka nam Allah, dž.š., podari da post i ibadete obavimo u zdravlju, a mjesec ramazan neka nam bude izvor oprosta i berićeta. 🌙",
                    "Hairli i bereketli ramazan, {IME}! Neka nam Allah primi post, teravije i dove, i neka nam ovaj mjesec bude pregršt dobrih djela. 🤲",
                    "Dočekujemo mjesec milosti, oprosta i spasa. Ramazan mubarek olsun tebi i tvojoj porodici, {IME}! 🌙",
                    "Ramazan mubarek olsun! 🌙🕌",
                    "رمضان مبارك! Ramazan mubarek olsun. Neka nam Allah olakša post i primi naše ibadete."
            },
            // Iftar (poziv)
            {
                    "Selam alejkum, {IME}! Pozivam te na zajednički iftar. Datum i vrijeme: ______ , mjesto: ______ . Biće nam drago da ti budemo domaćini. 🍽️🌙",
                    "Poštovani {IME}, ljubazno Vas pozivamo na zajednički iftar. Dođite sa porodicom. Hvala unaprijed i neka Allah primi naš post!",
                    "Iftar kod nas večeras! Dođi {IME}, rado ćemo te ugostiti. 🌙"
            },
            // Lejletul-kadr
            {
                    "Lejletul-kadr mubarek olsun, {IME}! Noć bolja od hiljadu mjeseci. Neka nam Allah primi dove i ibadete i oprosti nam grijehe. 🤲✨",
                    "Selam alejkum! Noćas je Lejletul-kadr. Provedimo je u namazu, Kur'anu i dovi. Neka nam Allah primi od nas, {IME}!",
                    "Lejletul-kadr mubarek olsun! Dova: Allahumme inneke afuvvun tuhibbul-afve fa'fu anni. ✨"
            },
            // Mevlud
            {
                    "Mevlud mubarek olsun, {IME}! Neka nas Allah, dž.š., učini od onih koji slijede put Njegovog miljenika Muhammeda, a.s., i neka nam podari njegov šefaat. Allahumme salli ala Muhammed. 🌹",
                    "Selam alejkum, {IME}! Čestitam rođenje Poslanika, a.s. Neka njegov primjer bude svjetlo našim životima. Mevlud mubarek olsun! 🌹",
                    "Pozivamo Vas na mevlud povodom rođenja Božijeg Poslanika, a.s. Datum i vrijeme: ______ , mjesto: ______ . Dobro nam došli!"
            },
            // Lejletul-miradž
            {
                    "Lejletul-miradž mubarek olsun, {IME}! Neka nas ova blagoslovljena noć podsjeti na vrijednost namaza i neka nam Allah primi dove. ⭐🤲",
                    "Selam alejkum! Noćas je Lejletul-miradž, noć Poslanikovog, a.s., uzdizanja. Provedimo je u zikru i salavatima. Mubarek olsun, {IME}!"
            },
            // Lejletul-berat
            {
                    "Lejletul-berat mubarek olsun, {IME}! Neka nam Allah u ovoj noći oprosta primi tevbu, oprosti grijehe i podari zdravlje i berićet. 🤲",
                    "Selam alejkum! Noćas je Lejletul-berat. Prostrimo se pred Allahom dovom i molbom za oprost. Mubarek olsun! 🌙"
            },
            // Hadž
            {
                    "Hadžiluk mubarek olsun, {IME}! Neka Allah primi tvoj hadž, oprosti ti grijehe i učini te od onih koji su se vratili kao tek rođeni. Hadžiluk selametom! 🕋",
                    "Selam alejkum, {IME}! Čestitam povratak sa hadža. Hadž ti bio primljen, a dove uslišane. Dobro nam došao! 🕋",
                    "Želim ti sretan put na hadž, {IME}. Neka ti Allah olakša sve obrede i primi tvoj hadž. Ne zaboravi nas u dovama! 🤲"
            },
            // Rođenje djeteta
            {
                    "Mašallah! Čestitam rođenje djeteta, {IME}! Neka ga Allah učini dobrim, zdravim i radošću roditeljima. Neka mu život bude pun imana i berićeta. 👶🤲",
                    "Čestitam Vam na novom članu porodice, {IME}! Neka Vam Allah podari zdravlje i sreću, a dijete neka raste u imanu i zdravlju. Mašallah!",
                    "Mubarek olsun novi mališan, {IME}! Neka Vas Allah obraduje njegovim zdravljem i dobrim odgojem. 👶"
            },
            // Vjenčanje
            {
                    "Mubarek olsun, {IME}! Neka Allah blagoslovi Vaš brak, ujedini Vas u dobru i podari Vam ljubav, razumijevanje i berićet. Barakallahu lekuma ve bareke alejkuma ve džemea bejnekuma fi hajr. 💍",
                    "Čestitam Vam sklapanje braka, {IME}! Neka Vam dom bude pun mira, ljubavi i dobrih djela. Sretno! 💍🤲",
                    "Pozivamo Vas na našu svadbu / nikah. Datum i vrijeme: ______ , mjesto: ______ . Obradujte nas svojim prisustvom!"
            },
            // Saučešće
            {
                    "Inna lillahi ve inna ilejhi radži'un. Primite moje iskreno saučešće, {IME}. Neka Allah rahmetli/rahmetlinji podari džennet, a vama snagu i strpljenje u ovom teškom trenutku. 🤍",
                    "Selam alejkum, {IME}. S tugom sam čuo/la vijest o preseljenju. Neka mu/joj Allah podari džennet, a vama sabur i utjehu. Moje saučešće cijeloj porodici.",
                    "Neka je rahmet rahmetlima, a vama od Allaha strpljenje i snaga. Primite iskreno saučešće, {IME}. 🤲",
                    "Obavještavamo Vas da je preselio/la na ahiret ______ . Dženaza će se klanjati ______ u ______ . Molimo Vas da prisustvujete i učinite dovu."
            },
            // Ozdravljenje
            {
                    "Selam alejkum, {IME}! Neka ti Allah podari brzo ozdravljenje i snagu. Mislim na tebe i učim dovu. 💚🤲",
                    "Šifa olsun, {IME}! Neka te Allah, dž.š., što prije vrati zdravlju. Tu sam ako ti išta treba.",
                    "Brz oporavak želim, {IME}! Neka ti Allah olakša i sve ružno pretvori u sabur i nagradu. 💚"
            },
            // Poziv džematu
            {
                    "Poštovani džematlije, obavještavamo Vas o sastanku / okupljanju: ______ . Datum i vrijeme: ______ , mjesto: ______ . Prisustvo je poželjno. Selam!",
                    "Selam alejkum, {IME}! Podsjećamo Vas na džematsko okupljanje: ______ . Dođite i dovedite i svoje najbliže. Hvala!",
                    "Obavijest: Vaktija / namaz / predavanje danas u ______ . Pozivamo sve da prisustvuju. Neka nam Allah primi ibadete. 🕌",
                    "Dragi {IME}, molimo Vas da potvrdite dolazak na ______ do ______ . Hvala na odazivu i selam svima u kući."
            }
    };

    /** Nazivi vrsta; zadnja je "Moji šabloni". */
    static String[] categories() {
        String[] out = new String[CATS.length + 1];
        System.arraycopy(CATS, 0, out, 0, CATS.length);
        out[CATS.length] = MINE;
        return out;
    }

    static ArrayList<String> texts(Context c, int cat) {
        ArrayList<String> out = new ArrayList<>();
        if (cat >= 0 && cat < TEXTS.length) {
            for (String s : TEXTS[cat]) out.add(s);
        } else {
            out.addAll(Store.myTemplates(c));
        }
        return out;
    }

    static boolean isMine(int cat) {
        return cat >= CATS.length;
    }

    /** Zamijeni {IME} imenom kontakta. */
    static String personalize(String text, String contactName) {
        String n = Util.firstName(contactName);
        if (n.isEmpty()) n = "prijatelju";
        return text.replace("{IME}", n);
    }
}
