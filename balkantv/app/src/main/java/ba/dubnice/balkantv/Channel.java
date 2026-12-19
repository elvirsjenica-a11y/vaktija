package ba.dubnice.balkantv;

import java.util.ArrayList;
import java.util.List;

public class Channel {
    public String name = "";
    public String url = "";
    public String logo = "";
    public String group = "";
    public String tvgId = "";
    public String userAgent;
    public String referer;
    public String catchupType;
    public String catchupSource;
    public int catchupDays;
    /** live, movie ili series */
    public String kind = "live";
    public final List<String> categories = new ArrayList<>();

    public boolean hasArchive() {
        return catchupType != null && catchupDays > 0;
    }
}
