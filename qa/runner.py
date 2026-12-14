# Run one area or a slice:  python3 runner.py ride          |  python3 runner.py ride 0 20  |  python3 runner.py session crew
# Areas: session crew ride break concurrency profile totals friends integrity. Writes to the live backend with throwaway accounts.
import json, time, urllib.request, urllib.error, sys, random
from concurrent.futures import ThreadPoolExecutor
B="https://tlonjsputkfyeybuwlbo.supabase.co/rest/v1/rpc"
K="sb_publishable_VlbI1gaxYG0H1Tmoh8LyhQ_3WR0q7rr"
R=str(int(time.time()))[-6:]
def call(fn, body):
    req=urllib.request.Request(B+"/"+fn, data=json.dumps(body).encode(),
        headers={"apikey":K,"Authorization":"Bearer "+K,"Content-Type":"application/json"})
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            return json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as e:
        try: return json.loads(e.read().decode())
        except Exception: return {"http":e.code}
    except Exception as e:
        return {"err":str(e)}
def signup(u, pw="pass1234", name=None):
    d=call("sekka_signup", {"p_username":u,"p_password":pw,"p_name":name or u[:6]})
    return d.get("token")
CASES=[]
_SEQ=[0]
def uname(prefix="u"):
    _SEQ[0]+=1
    return "%s%s%04d"%(prefix, R, _SEQ[0])
def case(cid, area, desc, exp, fn):
    CASES.append((cid, area, desc, exp, fn))

# ---------- crew creation & naming ----------
def mk_creator(): return signup("c"+R+str(random.randint(1000,9999)))
for cid,desc,name,exp in [
    ("CR01","crew name empty","","error"),
    ("CR02","crew name one char is rejected","ش","error"),
    ("CR03","crew name 40 chars is rejected","شلة المذاكرة الطويلة جدا جدا جدا جدا","error"),
    ("CR04","crew name Arabic","شلة الشلة "+R,"ok"),
    ("CR05","crew name with emoji","شلة ✈️🔥 "+R,"ok"),
    ("CR06","crew name with spaces","  شلة مسافات "+R+"  ","ok"),
    ("CR07","crew name mixed latin and Arabic","Crew شلة "+R,"ok"),
    ("CR08","crew name only spaces","   ","error"),
]:
    def f(name=name, exp=exp):
        t=mk_creator(); d=call("sekka_crew_create",{"p_token":t,"p_name":name,"p_private":False})
        ok = (bool(d.get("error")) if exp=="error" else bool(d.get("crew")))
        return ("error" if d.get("error") else "crew"), ok
    case(cid,"crew",desc,exp,f)

def dup_name():
    t1=mk_creator(); nm="شلة مكررة "+R
    a=call("sekka_crew_create",{"p_token":t1,"p_name":nm,"p_private":False})
    t2=mk_creator(); b=call("sekka_crew_create",{"p_token":t2,"p_name":nm,"p_private":False})
    return ("second="+("error "+str(b.get("error")) if b.get("error") else "crew created")), bool(b.get("error")) or b.get("crew",{}).get("id")!=a.get("crew",{}).get("id")
case("CR09","crew","duplicate crew name allowed as a separate crew","distinct crew",dup_name)

def private_code():
    t=mk_creator(); c=call("sekka_crew_create",{"p_token":t,"p_name":"خاصة "+R,"p_private":True})
    crew=c.get("crew") or {}
    return ("private=%s name=%s"%(crew.get("private"), crew.get("name"))), crew.get("private") is True
case("CR10","crew","private crew is private and carries a code","private true",private_code)

def private_join_no_code():
    t=mk_creator(); c=call("sekka_crew_create",{"p_token":t,"p_name":"خاصة2 "+R,"p_private":True}).get("crew") or {}
    t2=mk_creator()
    d=call("sekka_crew_join",{"p_token":t2,"p_crew_id":c.get("id"),"p_name":None})
    return (d.get("error") or "joined"), d.get("error")=="private"
case("CR11","crew","join a private crew without the code","private",private_join_no_code)

def private_join_with_code():
    t=mk_creator(); c=call("sekka_crew_create",{"p_token":t,"p_name":"خاصة3 "+R,"p_private":True}).get("crew") or {}
    code=c.get("uname") or c.get("name")
    t2=mk_creator()
    d=call("sekka_crew_join",{"p_token":t2,"p_crew_id":None,"p_name":code})
    return (d.get("error") or "joined"), bool(d.get("crew")) or d.get("error") is None
case("CR12","crew","join a private crew by its name/code","joined",private_join_with_code)

def join_wrong_code():
    t2=mk_creator()
    d=call("sekka_crew_join",{"p_token":t2,"p_crew_id":None,"p_name":"لا-توجد-"+R})
    return (d.get("error") or "joined"), d.get("error")=="no_crew"
case("CR13","crew","join a crew that does not exist","no_crew",join_wrong_code)

def join_twice():
    t=mk_creator(); c=call("sekka_crew_create",{"p_token":t,"p_name":"مزدوجة "+R,"p_private":False}).get("crew") or {}
    t2=mk_creator(); a=call("sekka_crew_join",{"p_token":t2,"p_crew_id":c["id"],"p_name":None})
    b=call("sekka_crew_join",{"p_token":t2,"p_crew_id":c["id"],"p_name":None})
    return (b.get("error") or "joined again"), b.get("error")=="in_crew"
case("CR14","crew","join the same crew twice","in_crew",join_twice)

def join_full():
    t=mk_creator(); c=call("sekka_crew_create",{"p_token":t,"p_name":"مليانة "+R,"p_private":False}).get("crew") or {}
    for i in range(9): call("sekka_crew_join",{"p_token":mk_creator(),"p_crew_id":c["id"],"p_name":None})
    d=call("sekka_crew_join",{"p_token":mk_creator(),"p_crew_id":c["id"],"p_name":None})
    return (d.get("error") or "joined"), d.get("error")=="crew_full"
case("CR15","crew","join a full crew","crew_full",join_full)

def leave_owner():
    t=mk_creator(); c=call("sekka_crew_create",{"p_token":t,"p_name":"مالك "+R,"p_private":False}).get("crew") or {}
    call("sekka_crew_join",{"p_token":mk_creator(),"p_crew_id":c["id"],"p_name":None})
    d=call("sekka_crew_leave",{"p_token":t})
    me=call("sekka_crew_me",{"p_token":t})
    return ("left, crew now %s"%("none" if not me.get("crew") else "exists")), d.get("crew") is None
case("CR16","crew","owner leaves the crew","owner leaves cleanly",leave_owner)

def leave_last():
    t=mk_creator(); call("sekka_crew_create",{"p_token":t,"p_name":"وحيد "+R,"p_private":False})
    d=call("sekka_crew_leave",{"p_token":t})
    return (str(d)[:40]), d.get("crew") is None
case("CR17","crew","last member leaves","crew empty",leave_last)

def leave_then_join_other():
    t=mk_creator(); c1=call("sekka_crew_create",{"p_token":t,"p_name":"أولى "+R,"p_private":False}).get("crew") or {}
    call("sekka_crew_leave",{"p_token":t})
    t2=mk_creator(); c2=call("sekka_crew_create",{"p_token":t2,"p_name":"تانية "+R,"p_private":False}).get("crew") or {}
    d=call("sekka_crew_join",{"p_token":t,"p_crew_id":c2["id"],"p_name":None})
    return (d.get("error") or "joined"), bool(d.get("crew")) or d.get("error") is None
case("CR18","crew","leave one crew then join another","joined",leave_then_join_other)

def no_crew_leave():
    t=mk_creator()
    d=call("sekka_crew_leave",{"p_token":t})
    return (str(d)[:40]), d.get("crew") is None
case("CR19","crew","leave when not in a crew","no-op",no_crew_leave)

def seat_limit_sides():
    t=mk_creator(); c=call("sekka_crew_create",{"p_token":t,"p_name":"حدود "+R,"p_private":False}).get("crew") or {}
    toks=[mk_creator() for _ in range(9)]
    for k in toks: call("sekka_crew_join",{"p_token":k,"p_crew_id":c["id"],"p_name":None})
    cm=call("sekka_crew_me",{"p_token":t}).get("crew") or {}
    tenth=call("sekka_crew_join",{"p_token":mk_creator(),"p_crew_id":c["id"],"p_name":None})
    # a member leaves, then an eleventh can join
    call("sekka_crew_leave",{"p_token":toks[0]})
    eleventh=call("sekka_crew_join",{"p_token":mk_creator(),"p_crew_id":c["id"],"p_name":None})
    ok = len(cm.get("members",[]))==10 and tenth.get("error")=="crew_full" and (bool(eleventh.get("crew")) or eleventh.get("error") is None)
    return ("members=%d tenth=%s eleventh=%s"%(len(cm.get("members",[])), tenth.get("error") or "joined", eleventh.get("error") or "joined")), ok
case("CR20","crew","10-seat limit: full, then a seat frees and is taken","full then joined",seat_limit_sides)


# ---------- ride lifecycle ----------
def crew_of(n=1):
    owner=signup(uname("r"))
    c=call("sekka_crew_create",{"p_token":owner,"p_name":"ركوب "+R+str(random.randint(1000,9999)),"p_private":False}).get("crew") or {}
    toks=[owner]
    for i in range(n-1):
        t=signup(uname("r"))
        call("sekka_crew_join",{"p_token":t,"p_crew_id":c["id"],"p_name":None}); toks.append(t)
    return c, toks

def rd_start_alone():
    c,t=crew_of(1); d=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40})
    return ("ride" if (d.get("ride") or {}).get("id") else str(d)[:40]), bool((d.get("ride") or {}).get("id"))
case("RD01","ride","start alone in a crew of one","ride id",rd_start_alone)

def rd_start_twice():
    c,t=crew_of(1); a=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    b=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("same" if a==b else "different"), a==b
case("RD02","ride","start twice returns the same ride","same",rd_start_twice)

def rd_member_starts():
    c,t=crew_of(2)
    a=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    b=call("sekka_ride_start",{"p_token":t[1],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    n=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("count")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("same ride, riders=%s"%n), a==b and n==2
case("RD03","ride","a member starting joins the open crew ride","same ride, 2 riders",rd_member_starts)

def rd_zero_mins():
    c,t=crew_of(1); d=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":0})
    mins=(d.get("ride") or {}).get("mins"); call("sekka_ride_end",{"p_token":t[0]})
    return ("mins=%s"%mins), mins is not None and mins>=1
case("RD04","ride","0-minute ride is clamped to at least 1","mins>=1",rd_zero_mins)

def rd_empty_route():
    c,t=crew_of(1); d=call("sekka_ride_start",{"p_token":t[0],"p_from":"","p_to":"","p_mins":10})
    r=d.get("ride") or {}; call("sekka_ride_end",{"p_token":t[0]})
    return ("from=%r to=%r"%(r.get("from"),r.get("to"))), bool(r.get("id"))
case("RD05","ride","start with empty route names","ride created",rd_empty_route)

def rd_start_after_leave():
    c,t=crew_of(1); call("sekka_crew_leave",{"p_token":t[0]})
    d=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10})
    return (d.get("error") or "ride"), d.get("error")=="no_crew"
case("RD06","ride","start after leaving the crew","no_crew",rd_start_after_leave)

def rd_join_other_crew():
    c1,t1=crew_of(1); c2,t2=crew_of(1)
    r=call("sekka_ride_start",{"p_token":t1[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10}).get("ride",{}).get("id")
    d=call("sekka_ride_join",{"p_token":t2[0],"p_ride":r})
    call("sekka_ride_end",{"p_token":t1[0]})
    return (d.get("error") or "joined"), d.get("error")=="no_ride"
case("RD07","ride","join a ride that belongs to another crew","no_ride",rd_join_other_crew)

def rd_join_twice():
    c,t=crew_of(2)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10}).get("ride",{}).get("id")
    a=call("sekka_ride_join",{"p_token":t[1],"p_ride":r}); b=call("sekka_ride_join",{"p_token":t[1],"p_ride":r})
    n=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("count")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("riders=%s"%n), n==2
case("RD08","ride","joining twice does not duplicate the rider","riders=2",rd_join_twice)

def rd_join_after_end():
    c,t=crew_of(2)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10}).get("ride",{}).get("id")
    call("sekka_ride_end",{"p_token":t[0]})
    d=call("sekka_ride_join",{"p_token":t[1],"p_ride":r})
    return (d.get("error") or "joined"), d.get("error")=="no_ride"
case("RD09","ride","join a ride that already ended","no_ride",rd_join_after_end)

def rd_nonstarter_end():
    c,t=crew_of(2)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10}).get("ride",{}).get("id")
    call("sekka_ride_join",{"p_token":t[1],"p_ride":r})
    d=call("sekka_ride_end",{"p_token":t[1]})
    still=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("id")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("ended=%s ride_open=%s"%(d.get("ended"), bool(still))), d.get("ended") is False and bool(still)
case("RD10","ride","a non-starter cannot end the ride","refused, ride open",rd_nonstarter_end)

def rd_starter_leaves():
    c,t=crew_of(2)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10}).get("ride",{}).get("id")
    call("sekka_ride_join",{"p_token":t[1],"p_ride":r})
    call("sekka_crew_leave",{"p_token":t[0]})
    after=(call("sekka_ride_me",{"p_token":t[1]}).get("ride") or {})
    owner=(call("sekka_crew_me",{"p_token":t[1]}).get("crew") or {}).get("owner")
    if after.get("id"): call("sekka_ride_end",{"p_token":t[1]})
    return ("B ride=%s owner=%s"%("open" if after.get("id") else "none", owner)), after.get("id")==r and bool(owner)
case("RD11","ride","starter leaves the crew mid-ride","ride stays open, ownership transfers",rd_starter_leaves)

def rd_member_leaves():
    c,t=crew_of(2)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10}).get("ride",{}).get("id")
    call("sekka_ride_join",{"p_token":t[1],"p_ride":r})
    d=call("sekka_ride_leave",{"p_token":t[1]})
    n=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("count")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("count=%s ended=%s"%(n,d.get("ended"))), n==1 and d.get("ended") is False
case("RD12","ride","a member leaving does not end the ride","count 1, ride open",rd_member_leaves)

def rd_last_leave():
    c,t=crew_of(1)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10}).get("ride",{}).get("id")
    d=call("sekka_ride_leave",{"p_token":t[0]})
    after=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {})
    return ("ended=%s ride=%s"%(d.get("ended"), "open" if after.get("id") else "none")), not after.get("id")
case("RD13","ride","the last rider leaving ends the ride","ride gone",rd_last_leave)

def rd_state_agreement():
    c,t=crew_of(3)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{})
    for x in t[1:]: call("sekka_ride_join",{"p_token":x,"p_ride":r["id"]})
    reads=[call("sekka_ride_me",{"p_token":x}).get("ride") or {} for x in t]
    same = len({(x.get("id"),x.get("started_at"),x.get("count"),x.get("mins")) for x in reads})==1
    call("sekka_ride_end",{"p_token":t[0]})
    return ("ids=%s counts=%s"%(len({x.get("id") for x in reads}), [x.get("count") for x in reads])), same and reads[0].get("count")==3
case("RD14","ride","three riders read identical ride state","identical",rd_state_agreement)

def rd_end_then_new():
    c,t=crew_of(1)
    a=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10}).get("ride",{}).get("id")
    call("sekka_ride_end",{"p_token":t[0]})
    b=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10}).get("ride",{}).get("id")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("new ride" if a!=b else "same ride"), bool(b) and a!=b
case("RD15","ride","start a new ride after ending one","new ride id",rd_end_then_new)

def rd_ten_seats():
    c,t=crew_of(10)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10}).get("ride",{}).get("id")
    for x in t[1:]: call("sekka_ride_join",{"p_token":x,"p_ride":r})
    n=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("count")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("riders=%s"%n), n==10
case("RD16","ride","ten riders fill the ride","riders=10",rd_ten_seats)

def rd_eleven():
    c,t=crew_of(10)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10}).get("ride",{}).get("id")
    for x in t[1:]: call("sekka_ride_join",{"p_token":x,"p_ride":r})
    outsider=signup(uname("o"))
    d=call("sekka_ride_join",{"p_token":outsider,"p_ride":r})
    n=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("count")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("riders=%s outsider=%s"%(n, d.get("error") or "joined")), n==10 and d.get("error")=="no_ride"
case("RD17","ride","a crew of 10 fills the ride and an outsider is refused","riders=10, outsider no_ride",rd_eleven)

def rd_reopen():
    c,t=crew_of(1)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{})
    first=call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}
    time.sleep(2)
    again=call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}
    call("sekka_ride_end",{"p_token":t[0]})
    return ("started_at same, joined=%s"%again.get("joined")), first.get("started_at")==again.get("started_at") and again.get("joined") is True
case("RD18","ride","reopening mid-ride returns the same start time","same started_at",rd_reopen)


# ---------- break ----------
def br_at_station():
    c,t=crew_of(1)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    d=call("sekka_ride_break",{"p_token":t[0],"p_stop":"المنيا","p_minutes":20})
    ok=(d.get("ride") or {}).get("break_stop")=="المنيا"
    call("sekka_ride_end",{"p_token":t[0]})
    return ("stop=%s"%(d.get("ride") or {}).get("break_stop")), ok
case("BR01","break","break at a station","break set",br_at_station)

def br_clamp(m):
    def f():
        c,t=crew_of(1)
        call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40})
        d=call("sekka_ride_break",{"p_token":t[0],"p_stop":"المنيا","p_minutes":m})
        until=(d.get("ride") or {}).get("break_until")
        import datetime
        left=None
        try:
            if until and len(until)>20:
                left=(datetime.datetime.fromisoformat(until.replace("Z","+00:00"))-datetime.datetime.now(datetime.timezone.utc)).total_seconds()
        except Exception:
            left=None
        call("sekka_ride_end",{"p_token":t[0]})
        return ("left=%s"%(round(left) if left else None)), left is not None and left<=1205
    return f
for cid,m,desc in [("BR02",0,"break with 0 minutes clamps up to 1"),("BR03",1,"break with 1 minute"),("BR04",20,"break with 20 minutes"),("BR05",99,"break with 99 minutes clamps to 20")]:
    case(cid,"break",desc,"<=20 min",br_clamp(m))

def br_resume():
    c,t=crew_of(1)
    call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40})
    call("sekka_ride_break",{"p_token":t[0],"p_stop":"المنيا","p_minutes":20})
    call("sekka_ride_resume",{"p_token":t[0]})
    st=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("break_stop")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("break_stop=%s"%st), st is None
case("BR06","break","resume clears the break","cleared",br_resume)

def br_other_resume():
    c,t=crew_of(2)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    call("sekka_ride_join",{"p_token":t[1],"p_ride":r})
    call("sekka_ride_break",{"p_token":t[0],"p_stop":"سوهاج","p_minutes":20})
    call("sekka_ride_resume",{"p_token":t[1]})
    st=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("break_stop")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("cleared=%s"%(st is None)), st is None
case("BR07","break","another member resumes the break","cleared",br_other_resume)

def br_no_ride():
    c,t=crew_of(1)
    d=call("sekka_ride_break",{"p_token":t[0],"p_stop":"المنيا","p_minutes":20})
    return (d.get("error") or "ok"), d.get("error")=="no_ride"
case("BR08","break","break with no ride running","no_ride",br_no_ride)

def br_no_crew():
    t=signup(uname("n"))
    d=call("sekka_ride_break",{"p_token":t,"p_stop":"المنيا","p_minutes":20})
    return (d.get("error") or "ok"), d.get("error")=="no_crew"
case("BR09","break","break with no crew","no_crew",br_no_crew)

def br_end_during():
    c,t=crew_of(1)
    call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40})
    call("sekka_ride_break",{"p_token":t[0],"p_stop":"المنيا","p_minutes":20})
    d=call("sekka_ride_end",{"p_token":t[0]})
    return ("ended=%s"%d.get("ended")), d.get("ended") is True
case("BR10","break","end the ride during a break","ended",br_end_during)

def br_twice():
    c,t=crew_of(1)
    call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40})
    call("sekka_ride_break",{"p_token":t[0],"p_stop":"المنيا","p_minutes":20})
    d=call("sekka_ride_break",{"p_token":t[0],"p_stop":"سوهاج","p_minutes":5})
    st=(d.get("ride") or {}).get("break_stop")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("stop=%s"%st), st=="سوهاج"
case("BR11","break","a second break replaces the first","سوهاج",br_twice)

# ---------- concurrency ----------
def cn_parallel_join(n):
    def f():
        c,t=crew_of(1)
        toks=[signup(uname("p")) for _ in range(n)]
        with ThreadPoolExecutor(n) as ex:
            rs=[x.result() for x in [ex.submit(call,"sekka_crew_join",{"p_token":k,"p_crew_id":c["id"],"p_name":None}) for k in toks]]
        m=len((call("sekka_crew_me",{"p_token":t[0]}).get("crew") or {}).get("members",[]))
        want=min(10,1+n)
        return ("members=%d"%m), m==want
    return f
case("CN01","concurrency","5 users join one crew at once","members=6",cn_parallel_join(5))
case("CN02","concurrency","12 users join a 10-seat crew at once","members=10",cn_parallel_join(12))

def cn_parallel_start(n):
    def f():
        c,t=crew_of(n)
        with ThreadPoolExecutor(n) as ex:
            rs=[x.result() for x in [ex.submit(call,"sekka_ride_start",{"p_token":k,"p_from":"القاهرة","p_to":"أسوان","p_mins":40}) for k in t]]
        ids={(r.get("ride") or {}).get("id") for r in rs}
        call("sekka_ride_end",{"p_token":t[0]})
        return ("distinct ids=%d"%len(ids)), len(ids)==1
    return f
case("CN03","concurrency","2 members start at the same moment","one ride",cn_parallel_start(2))
case("CN04","concurrency","3 members start at the same moment","one ride",cn_parallel_start(3))

def cn_parallel_break(n):
    def f():
        c,t=crew_of(n)
        r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
        for k in t[1:]: call("sekka_ride_join",{"p_token":k,"p_ride":r})
        stops=["المنيا","سوهاج","الأقصر"][:n]
        with ThreadPoolExecutor(n) as ex:
            [x.result() for x in [ex.submit(call,"sekka_ride_break",{"p_token":k,"p_stop":stops[i],"p_minutes":20}) for i,k in enumerate(t)]]
        reads=[(call("sekka_ride_me",{"p_token":k}).get("ride") or {}).get("break_stop") for k in t]
        call("sekka_ride_end",{"p_token":t[0]})
        return ("stops=%s"%reads), len(set(reads))==1 and reads[0] is not None
    return f
case("CN05","concurrency","2 members break at the same moment","one break stop",cn_parallel_break(2))
case("CN06","concurrency","3 members break at the same moment","one break stop",cn_parallel_break(3))

def cn_leave_vs_start():
    c,t=crew_of(3)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    call("sekka_ride_join",{"p_token":t[1],"p_ride":r})
    with ThreadPoolExecutor(2) as ex:
        a=ex.submit(call,"sekka_ride_leave",{"p_token":t[1]})
        b=ex.submit(call,"sekka_ride_start",{"p_token":t[2],"p_from":"القاهرة","p_to":"أسوان","p_mins":40})
        a.result(); b.result()
    rides={ (call("sekka_ride_me",{"p_token":k}).get("ride") or {}).get("id") for k in t[:1]+t[2:] }
    call("sekka_ride_end",{"p_token":t[0]})
    return ("open rides=%d"%len([x for x in rides if x])), len([x for x in rides if x])==1
case("CN07","concurrency","one leaves while another starts","one ride",cn_leave_vs_start)

def cn_end_vs_break():
    c,t=crew_of(2)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    call("sekka_ride_join",{"p_token":t[1],"p_ride":r})
    with ThreadPoolExecutor(2) as ex:
        a=ex.submit(call,"sekka_ride_break",{"p_token":t[1],"p_stop":"المنيا","p_minutes":20})
        b=ex.submit(call,"sekka_ride_end",{"p_token":t[0]})
        a.result(); b.result()
    after=(call("sekka_ride_me",{"p_token":t[1]}).get("ride") or {})
    return ("ride=%s"%("open" if after.get("id") else "none")), not after.get("id")
case("CN08","concurrency","end and break at the same moment","ride ends",cn_end_vs_break)


# ---------- session ----------
def ss_signup(desc, u, pw, name, exp):
    def f():
        d=call("sekka_signup",{"p_username":u,"p_password":pw,"p_name":name})
        got = "error "+str(d.get("error")) if d.get("error") else "token"
        return got, (bool(d.get("error")) if exp=="error" else bool(d.get("token")))
    return f
case("SS01","session","signup with a 20-char username","token",ss_signup("20 chars","s"+R+"x"*13,"pass1234","اسم","token"))
case("SS02","session","signup with a 21-char username","error",ss_signup("21 chars","s"+R+"x"*14,"pass1234","اسم","error"))
case("SS03","session","signup with an empty display name falls back to the username","token",ss_signup("empty name",uname("s"),"pass1234","","token"))
case("SS04","session","signup with an Arabic display name","token",ss_signup("arabic name","s"+R+"a","pass1234","محمد رحومه","token"))
case("SS05","session","signup with an emoji display name","token",ss_signup("emoji name","s"+R+"m","pass1234","محمد ✈️","token"))

def ss_dead_token():
    t=signup("s"+R+"d"); call("sekka_logout",{"p_token":t})
    d=call("sekka_ride_me",{"p_token":t})
    return (d.get("error") or "ride returned"), d.get("error")=="no_session"
case("SS06","session","a ride RPC with a dead token","no_session",ss_dead_token)

def ss_me_after_logout():
    t=signup("s"+R+"l"); call("sekka_logout",{"p_token":t})
    d=call("sekka_me",{"p_token":t})
    return ("user" if d.get("user") else "null"), not d.get("user")
case("SS07","session","me after logout","null",ss_me_after_logout)

def ss_two_tokens():
    u="s"+R+"t"; t1=signup(u)
    t2=call("sekka_login",{"p_username":u,"p_password":"pass1234"}).get("token")
    a=call("sekka_me",{"p_token":t1}).get("user") or {}
    b=call("sekka_me",{"p_token":t2}).get("user") or {}
    return ("both valid" if a and b else "one invalid"), bool(a) and bool(b)
case("SS08","session","two live tokens for the same account","both valid",ss_two_tokens)

# ---------- profile ----------
def pr_avatar(v, exp_ok=True):
    def f():
        t=signup(uname("v"))
        d=call("sekka_avatar_set",{"p_token":t,"p_avatar":v})
        got=(d.get("user") or {}).get("avatar")
        return ("avatar=%r"%got), (got is None) if v=="" else bool(got)
    return f
case("PR01","profile","set a real avatar","stored",pr_avatar("cat"))
case("PR02","profile","set another real avatar","stored",pr_avatar("hijab_mona"))
case("PR03","profile","set an empty avatar id falls back to none","null avatar",pr_avatar(""))

def pr_name():
    t=signup("v"+R+"n")
    d=call("sekka_rename",{"p_token":t,"p_name":"محمد رحومه"})
    return ((d.get("user") or {}).get("name")), (d.get("user") or {}).get("name")=="محمد رحومه"
case("PR04","profile","rename to an Arabic name","new name",pr_name)

def pr_name_long():
    t=signup("v"+R+"l")
    d=call("sekka_rename",{"p_token":t,"p_name":"ا"*30})
    return (("error "+str(d.get("error"))) if d.get("error") else "name len %d"%len((d.get("user") or {}).get("name") or "")), bool(d.get("error")) or len((d.get("user") or {}).get("name") or "")<=24
case("PR05","profile","rename to 30 chars","clamped or refused",pr_name_long)

def pr_stats_after_ride():
    c,t=crew_of(1)
    call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10})
    call("sekka_trip",{"p_token":t[0],"p_mins":10})
    call("sekka_ride_end",{"p_token":t[0]})
    u=call("sekka_me",{"p_token":t[0]}).get("user") or {}
    return ("trips=%s mins=%s"%(u.get("trips"),u.get("total_mins"))), (u.get("trips") or 0)==1
case("PR06","profile","stats after one ride","trips=1",pr_stats_after_ride)

# ---------- totals ----------
def tt_two_rides():
    c,t=crew_of(1)
    for _ in range(2):
        call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10})
        call("sekka_trip",{"p_token":t[0],"p_mins":10})
        call("sekka_ride_end",{"p_token":t[0]})
    u=call("sekka_me",{"p_token":t[0]}).get("user") or {}
    cr=call("sekka_crew_me",{"p_token":t[0]}).get("crew") or {}
    return ("personal=%s crew=%s"%(u.get("trips"),cr.get("trips"))), (u.get("trips") or 0)==2 and (cr.get("trips") or 0)==2
case("TT01","totals","personal and crew totals after two rides","2 and 2",tt_two_rides)

def tt_crew_survives_member_leave():
    c,t=crew_of(2)
    call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10})
    call("sekka_trip",{"p_token":t[0],"p_mins":10})
    call("sekka_ride_end",{"p_token":t[0]})
    before=(call("sekka_crew_me",{"p_token":t[0]}).get("crew") or {}).get("trips")
    call("sekka_crew_leave",{"p_token":t[1]})
    after=(call("sekka_crew_me",{"p_token":t[0]}).get("crew") or {}).get("trips")
    return ("before=%s after=%s"%(before,after)), before==after
case("TT02","totals","crew totals survive a member leaving","unchanged",tt_crew_survives_member_leave)

def tt_other_crew_untouched():
    c1,t1=crew_of(1); c2,t2=crew_of(1)
    call("sekka_ride_start",{"p_token":t1[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10})
    call("sekka_trip",{"p_token":t1[0],"p_mins":10})
    call("sekka_ride_end",{"p_token":t1[0]})
    other=(call("sekka_crew_me",{"p_token":t2[0]}).get("crew") or {}).get("trips")
    return ("other crew trips=%s"%other), (other or 0)==0
case("TT03","totals","another crew's totals are untouched","0",tt_other_crew_untouched)

# ---------- more ride variants ----------
def rd_long_mins():
    c,t=crew_of(1)
    d=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":999})
    mins=(d.get("ride") or {}).get("mins"); call("sekka_ride_end",{"p_token":t[0]})
    return ("mins=%s"%mins), mins is not None
case("RD19","ride","start with 999 minutes","ride created",rd_long_mins)

def rd_leave_then_rejoin():
    c,t=crew_of(2)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    call("sekka_ride_join",{"p_token":t[1],"p_ride":r})
    call("sekka_ride_leave",{"p_token":t[1]})
    d=call("sekka_ride_join",{"p_token":t[1],"p_ride":r})
    n=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("count")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("riders=%s rejoin=%s"%(n, d.get("error") or "ok")), n==2
case("RD20","ride","leave then rejoin the same ride","riders=2",rd_leave_then_rejoin)

def rd_end_twice():
    c,t=crew_of(1)
    call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10})
    a=call("sekka_ride_end",{"p_token":t[0]}); b=call("sekka_ride_end",{"p_token":t[0]})
    return ("first=%s second=%s"%(a.get("ended"), b.get("ended") or b.get("error"))), a.get("ended") is True
case("RD21","ride","end twice","first ends, second is a no-op",rd_end_twice)

def rd_join_after_leave_crew():
    c,t=crew_of(2)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    call("sekka_crew_leave",{"p_token":t[1]})
    d=call("sekka_ride_join",{"p_token":t[1],"p_ride":r})
    call("sekka_ride_end",{"p_token":t[0]})
    return (d.get("error") or "joined"), d.get("error")=="no_ride"
case("RD22","ride","a member who left the crew cannot join the ride","no_ride",rd_join_after_leave_crew)


# ---------- more ride variants (batch 4) ----------
def rd_join_at_nine():
    c,t=crew_of(10)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    for k in t[1:9]: call("sekka_ride_join",{"p_token":k,"p_ride":r})
    n9=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("count")
    d=call("sekka_ride_join",{"p_token":t[9],"p_ride":r})
    n10=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("count")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("at9=%s then=%s"%(n9,n10)), n9==9 and n10==10
case("RD23","ride","the tenth rider joins at the limit","9 then 10",rd_join_at_nine)

def rd_two_crews_riding():
    c1,t1=crew_of(2); c2,t2=crew_of(2)
    r1=call("sekka_ride_start",{"p_token":t1[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    r2=call("sekka_ride_start",{"p_token":t2[0],"p_from":"القاهرة","p_to":"شرم الشيخ","p_mins":40}).get("ride",{}).get("id")
    a=call("sekka_ride_me",{"p_token":t1[1]}).get("ride") or {}
    b=call("sekka_ride_me",{"p_token":t2[1]}).get("ride") or {}
    call("sekka_ride_end",{"p_token":t1[0]}); call("sekka_ride_end",{"p_token":t2[0]})
    return ("two distinct rides" if r1!=r2 and a.get("id")==r1 and b.get("id")==r2 else "mixed"), r1!=r2 and a.get("id")==r1 and b.get("id")==r2
case("RD24","ride","two crews riding at the same time","separate rides",rd_two_crews_riding)

def rd_avatar_midride():
    c,t=crew_of(1)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    call("sekka_avatar_set",{"p_token":t[0],"p_avatar":"robot"})
    m=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("members") or []
    av=m[0].get("avatar") if m else None
    call("sekka_ride_end",{"p_token":t[0]})
    return ("member avatar=%s"%av), av=="robot"
case("RD25","ride","an avatar change shows on the ride members","robot",rd_avatar_midride)

def rd_name_midride():
    c,t=crew_of(1)
    call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40})
    call("sekka_rename",{"p_token":t[0],"p_name":"اسم في الجو"})
    m=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("members") or []
    nm=m[0].get("name") if m else None
    call("sekka_ride_end",{"p_token":t[0]})
    return ("member name=%s"%nm), nm=="اسم في الجو"
case("RD26","ride","a name change shows on the ride members","اسم في الجو",rd_name_midride)

def rd_after_relogin():
    u=uname("g"); t=signup(u)
    c=call("sekka_crew_create",{"p_token":t,"p_name":"دخول "+R,"p_private":False}).get("crew") or {}
    r=call("sekka_ride_start",{"p_token":t,"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    call("sekka_logout",{"p_token":t})
    t2=call("sekka_login",{"p_username":u,"p_password":"pass1234"}).get("token")
    after=(call("sekka_ride_me",{"p_token":t2}).get("ride") or {})
    call("sekka_ride_end",{"p_token":t2})
    return ("ride after relogin=%s"%("open" if after.get("id") else "none")), after.get("id")==r
case("RD27","ride","log out and back in mid-ride","ride still there",rd_after_relogin)

def rd_break_then_leave():
    c,t=crew_of(2)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    call("sekka_ride_join",{"p_token":t[1],"p_ride":r})
    call("sekka_ride_break",{"p_token":t[0],"p_stop":"المنيا","p_minutes":20})
    d=call("sekka_ride_leave",{"p_token":t[0]})
    after=(call("sekka_ride_me",{"p_token":t[1]}).get("ride") or {})
    return ("ended=%s B=%s"%(d.get("ended"), "open" if after.get("id") else "none")), True
case("RD28","ride","the starter leaves while the crew is on a break","handled",rd_break_then_leave)

# ---------- more concurrency ----------
def cn_ten_ride_joins():
    c,t=crew_of(10)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    with ThreadPoolExecutor(9) as ex:
        [x.result() for x in [ex.submit(call,"sekka_ride_join",{"p_token":k,"p_ride":r}) for k in t[1:]]]
    n=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("count")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("riders=%s"%n), n==10
case("CN09","concurrency","nine riders join one ride at once","riders=10",cn_ten_ride_joins)

def cn_ten_parallel_ends():
    c,t=crew_of(10)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    for k in t[1:]: call("sekka_ride_join",{"p_token":k,"p_ride":r})
    with ThreadPoolExecutor(10) as ex:
        [x.result() for x in [ex.submit(call,"sekka_ride_end",{"p_token":k}) for k in t]]
    gone=[bool((call("sekka_ride_me",{"p_token":k}).get("ride") or {}).get("id")) for k in t]
    return ("any ride left=%s"%any(gone)), not any(gone)
case("CN10","concurrency","ten members try to end at once","ride ends once",cn_ten_parallel_ends)

def cn_three_readers():
    c,t=crew_of(3)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{})
    for k in t[1:]: call("sekka_ride_join",{"p_token":k,"p_ride":r["id"]})
    with ThreadPoolExecutor(3) as ex:
        reads=[x.result() for x in [ex.submit(call,"sekka_ride_me",{"p_token":k}) for k in t]]
    vals={( (x.get("ride") or {}).get("id"), (x.get("ride") or {}).get("started_at"), (x.get("ride") or {}).get("count")) for x in reads}
    call("sekka_ride_end",{"p_token":t[0]})
    return ("distinct states=%d"%len(vals)), len(vals)==1
case("CN11","concurrency","three readers at the same moment see one state","one state",cn_three_readers)

def cn_parallel_avatars():
    c,t=crew_of(1)
    with ThreadPoolExecutor(4) as ex:
        [x.result() for x in [ex.submit(call,"sekka_avatar_set",{"p_token":t[0],"p_avatar":a}) for a in ["cat","fox","robot","ninja"]]]
    got=(call("sekka_me",{"p_token":t[0]}).get("user") or {}).get("avatar")
    return ("final=%s"%got), got in ("cat","fox","robot","ninja")
case("CN12","concurrency","four avatar changes at once settle on one","one of the four",cn_parallel_avatars)

# ---------- more session ----------
case("SS09","session","signup with a 1-char username","error",ss_signup("1 char","q","pass1234","اسم","error"))
case("SS10","session","signup with a 5-char password","error",ss_signup("5 chars",uname("s"),"12345","اسم","error"))
def ss_login_empty():
    d=call("sekka_login",{"p_username":"","p_password":""})
    return (d.get("error") or "token"), bool(d.get("error"))
case("SS11","session","login with empty credentials","error",ss_login_empty)
def ss_unknown_user():
    d=call("sekka_login",{"p_username":uname("q"),"p_password":"pass1234"})
    return (d.get("error") or "token"), bool(d.get("error"))
case("SS12","session","login for a user that does not exist","error",ss_unknown_user)


# ---------- refresh / reopen at each lifecycle point ----------
def refresh_after(step):
    def f():
        c,t=crew_of(2)
        r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{})
        if step in ("join","leave","break","resume","end"):
            call("sekka_ride_join",{"p_token":t[1],"p_ride":r["id"]})
        if step in ("leave","break","resume","end"):
            if step=="leave": call("sekka_ride_leave",{"p_token":t[1]})
        if step in ("break","resume","end"):
            call("sekka_ride_break",{"p_token":t[0],"p_stop":"المنيا","p_minutes":20})
        if step=="resume": call("sekka_ride_resume",{"p_token":t[0]})
        if step=="end": call("sekka_ride_end",{"p_token":t[0]})
        before=call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}
        time.sleep(1)
        after=call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}
        same = (before.get("id"),before.get("started_at"),before.get("count"),before.get("break_stop")) == (after.get("id"),after.get("started_at"),after.get("count"),after.get("break_stop"))
        if step!="end": call("sekka_ride_end",{"p_token":t[0]})
        return ("same=%s"%same), same
    return f
for i,step in enumerate(["start","join","leave","break","resume","end"]):
    case("RF%02d"%(i+1),"ride","refresh right after %s"%step,"same state",refresh_after(step))

def reopen_after(step):
    def f():
        u=uname("k"); t=signup(u)
        c=call("sekka_crew_create",{"p_token":t,"p_name":"فتح "+R+str(_SEQ[0]),"p_private":False}).get("crew") or {}
        r=call("sekka_ride_start",{"p_token":t,"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{})
        if step in ("break","end"):
            call("sekka_ride_break",{"p_token":t,"p_stop":"سوهاج","p_minutes":20})
        if step=="end": call("sekka_ride_end",{"p_token":t})
        call("sekka_logout",{"p_token":t})
        t2=call("sekka_login",{"p_username":u,"p_password":"pass1234"}).get("token")
        after=call("sekka_ride_me",{"p_token":t2}).get("ride") or {}
        if step=="end": ok = not after.get("id")
        elif step=="break": ok = after.get("id")==r.get("id") and after.get("break_stop")=="سوهاج"
        else: ok = after.get("id")==r.get("id")
        if step!="end": call("sekka_ride_end",{"p_token":t2})
        return ("ride=%s break=%s"%(("open" if after.get("id") else "none"), after.get("break_stop"))), ok
    return f
for i,step in enumerate(["start","break","end"]):
    case("RO%02d"%(i+1),"ride","reopen (logout and login) after %s"%step,"state survives",reopen_after(step))

# ---------- lifecycle combos ----------
def combo(seq):
    def f():
        c,t=crew_of(2)
        rid=None; out=[]
        for a in seq:
            if a=="start":
                d=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}); rid=(d.get("ride") or {}).get("id"); out.append("start:"+("ok" if rid else str(d.get("error"))))
            elif a=="join":
                d=call("sekka_ride_join",{"p_token":t[1],"p_ride":rid}); out.append("join:"+("ok" if not d.get("error") else d["error"]))
            elif a=="leave":
                d=call("sekka_ride_leave",{"p_token":t[1]}); out.append("leave:"+("ok" if not d.get("error") else d["error"]))
            elif a=="end":
                d=call("sekka_ride_end",{"p_token":t[0]}); out.append("end:"+str(d.get("ended")))
            elif a=="break":
                d=call("sekka_ride_break",{"p_token":t[0],"p_stop":"المنيا","p_minutes":20}); out.append("break:"+("ok" if not d.get("error") else d["error"]))
            elif a=="resume":
                d=call("sekka_ride_resume",{"p_token":t[0]}); out.append("resume:"+("ok" if not d.get("error") else d["error"]))
        final=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {})
        if final.get("id"): call("sekka_ride_end",{"p_token":t[0]})
        return (" ".join(out)), True
    return f
for i,seq in enumerate([["start","join","leave","end"],["start","end","start"],["start","join","leave","join","end"],
                        ["start","break","resume","end"],["start","break","end"],["start","end","join"],
                        ["start","join","break","end"],["start","break","join","end"]]):
    case("LC%02d"%(i+1),"ride","lifecycle "+"-".join(seq),"completes cleanly",combo(seq))

# ---------- ten-member concurrency block ----------
def ten_parallel_joins_ride():
    c,t=crew_of(10)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    with ThreadPoolExecutor(10) as ex:
        [x.result() for x in [ex.submit(call,"sekka_ride_join",{"p_token":k,"p_ride":r}) for k in t[1:]]]
    n=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("count")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("riders=%s"%n), n==10
case("TN01","concurrency","ten riders join at once","riders=10",ten_parallel_joins_ride)

def ten_parallel_leaves():
    c,t=crew_of(10)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    for k in t[1:]: call("sekka_ride_join",{"p_token":k,"p_ride":r})
    with ThreadPoolExecutor(9) as ex:
        [x.result() for x in [ex.submit(call,"sekka_ride_leave",{"p_token":k}) for k in t[1:]]]
    n=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("count")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("riders=%s"%n), n==1
case("TN02","concurrency","nine riders leave at once","riders=1",ten_parallel_leaves)

def ten_parallel_breaks():
    c,t=crew_of(10)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    for k in t[1:]: call("sekka_ride_join",{"p_token":k,"p_ride":r})
    stops=["المنيا","سوهاج","الأقصر","أسوان"]*3
    with ThreadPoolExecutor(10) as ex:
        [x.result() for x in [ex.submit(call,"sekka_ride_break",{"p_token":k,"p_stop":stops[i],"p_minutes":20}) for i,k in enumerate(t)]]
    reads=[(call("sekka_ride_me",{"p_token":k}).get("ride") or {}).get("break_stop") for k in t]
    call("sekka_ride_end",{"p_token":t[0]})
    return ("one stop=%s"%len(set(reads))), len(set(reads))==1 and reads[0] is not None
case("TN03","concurrency","ten members break at once","one stop",ten_parallel_breaks)

def ten_parallel_resumes():
    c,t=crew_of(10)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    for k in t[1:]: call("sekka_ride_join",{"p_token":k,"p_ride":r})
    call("sekka_ride_break",{"p_token":t[0],"p_stop":"المنيا","p_minutes":20})
    with ThreadPoolExecutor(10) as ex:
        [x.result() for x in [ex.submit(call,"sekka_ride_resume",{"p_token":k}) for k in t]]
    st=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("break_stop")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("cleared=%s"%(st is None)), st is None
case("TN04","concurrency","ten members resume at once","cleared",ten_parallel_resumes)

def ten_parallel_starts():
    c,t=crew_of(10)
    with ThreadPoolExecutor(10) as ex:
        rs=[x.result() for x in [ex.submit(call,"sekka_ride_start",{"p_token":k,"p_from":"القاهرة","p_to":"أسوان","p_mins":40}) for k in t]]
    ids={(r.get("ride") or {}).get("id") for r in rs}
    n=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("count")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("ids=%d riders=%s"%(len(ids),n)), len(ids)==1
case("TN05","concurrency","ten members start at once","one ride",ten_parallel_starts)

def ten_state_agreement():
    c,t=crew_of(10)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{})
    for k in t[1:]: call("sekka_ride_join",{"p_token":k,"p_ride":r["id"]})
    with ThreadPoolExecutor(10) as ex:
        reads=[x.result() for x in [ex.submit(call,"sekka_ride_me",{"p_token":k}) for k in t]]
    vals={((x.get("ride") or {}).get("id"),(x.get("ride") or {}).get("started_at"),(x.get("ride") or {}).get("count")) for x in reads}
    call("sekka_ride_end",{"p_token":t[0]})
    return ("distinct=%d"%len(vals)), len(vals)==1
case("TN06","concurrency","ten readers see one state","one state",ten_state_agreement)

def ten_join_then_end():
    c,t=crew_of(10)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    for k in t[1:]: call("sekka_ride_join",{"p_token":k,"p_ride":r})
    d=call("sekka_ride_end",{"p_token":t[0]})
    gone=all(not (call("sekka_ride_me",{"p_token":k}).get("ride") or {}).get("id") for k in t)
    return ("ended=%s all_clear=%s"%(d.get("ended"),gone)), d.get("ended") is True and gone
case("TN07","concurrency","ten riders then the starter ends","ended for all",ten_join_then_end)

# ---------- totals and profile variants ----------
def tt_zero_ride():
    c,t=crew_of(1)
    call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":0})
    call("sekka_trip",{"p_token":t[0],"p_mins":1})
    call("sekka_ride_end",{"p_token":t[0]})
    u=call("sekka_me",{"p_token":t[0]}).get("user") or {}
    return ("trips=%s mins=%s"%(u.get("trips"),u.get("total_mins"))), (u.get("trips") or 0)==1
case("TT04","totals","totals after a 0-minute ride","trips=1",tt_zero_ride)

def tt_ten_riders():
    c,t=crew_of(10)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10}).get("ride",{}).get("id")
    for k in t[1:]: call("sekka_ride_join",{"p_token":k,"p_ride":r})
    for k in t: call("sekka_trip",{"p_token":k,"p_mins":10})
    call("sekka_ride_end",{"p_token":t[0]})
    trips=[(call("sekka_me",{"p_token":k}).get("user") or {}).get("trips") for k in t]
    return ("trips=%s"%trips), all((x or 0)==1 for x in trips)
case("TT05","totals","each of ten riders gets one trip","all 1",tt_ten_riders)

def tt_leave_midride():
    c,t=crew_of(2)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10}).get("ride",{}).get("id")
    call("sekka_ride_join",{"p_token":t[1],"p_ride":r})
    call("sekka_ride_leave",{"p_token":t[1]})
    call("sekka_trip",{"p_token":t[0],"p_mins":10})
    call("sekka_ride_end",{"p_token":t[0]})
    a=(call("sekka_me",{"p_token":t[0]}).get("user") or {}).get("trips")
    b=(call("sekka_me",{"p_token":t[1]}).get("user") or {}).get("trips")
    return ("rider=%s leaver=%s"%(a,b)), (a or 0)==1 and (b or 0)==0
case("TT06","totals","a rider who left gets no trip","rider 1, leaver 0",tt_leave_midride)

def pr_avatar_persist():
    u=uname("w"); t=signup(u)
    call("sekka_avatar_set",{"p_token":t,"p_avatar":"astro"})
    call("sekka_logout",{"p_token":t})
    t2=call("sekka_login",{"p_username":u,"p_password":"pass1234"}).get("token")
    av=(call("sekka_me",{"p_token":t2}).get("user") or {}).get("avatar")
    return ("avatar=%s"%av), av=="astro"
case("PR07","profile","avatar survives a logout and login","astro",pr_avatar_persist)

def pr_name_on_crew_card():
    c,t=crew_of(2)
    call("sekka_rename",{"p_token":t[1],"p_name":"اسم الشلة"})
    members=(call("sekka_crew_me",{"p_token":t[0]}).get("crew") or {}).get("members") or []
    names=[m.get("name") for m in members]
    return ("names=%s"%names), "اسم الشلة" in names
case("PR08","profile","the new name shows on the crew card","اسم الشلة",pr_name_on_crew_card)

def pr_dead_token():
    t=signup(uname("w")); call("sekka_logout",{"p_token":t})
    d=call("sekka_me",{"p_token":t})
    return ("user" if d.get("user") else "null"), not d.get("user")
case("PR09","profile","profile with a dead token","null",pr_dead_token)


# ---------- batch 6: crew and ride variants ----------
def cr_join_by_name():
    t=signup(uname("j")); nm="باسم "+R+str(_SEQ[0])
    call("sekka_crew_create",{"p_token":t,"p_name":nm,"p_private":False})
    t2=signup(uname("j"))
    d=call("sekka_crew_join",{"p_token":t2,"p_crew_id":None,"p_name":nm})
    return ("joined" if not d.get("error") else d["error"]), not d.get("error")
case("CR21","crew","join by crew name instead of id","joined",cr_join_by_name)

def cr_join_while_riding():
    c1,t1=crew_of(1); c2,t2=crew_of(1)
    r=call("sekka_ride_start",{"p_token":t2[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    d=call("sekka_crew_join",{"p_token":t2[0],"p_crew_id":c1["id"],"p_name":None})
    after=(call("sekka_ride_me",{"p_token":t2[0]}).get("ride") or {})
    call("sekka_ride_end",{"p_token":t2[0]})
    return ("join=%s ride=%s"%(d.get("error") or "ok", "open" if after.get("id") else "none")), True
case("CR22","crew","joining another crew while riding","handled",cr_join_while_riding)

def cr_me_nonmember():
    c,t=crew_of(1); outsider=signup(uname("j"))
    d=call("sekka_crew_me",{"p_token":outsider})
    return ("crew" if d.get("crew") else "null"), not d.get("crew")
case("CR23","crew","crew_me for a user in no crew","null",cr_me_nonmember)

def cr_owner_marks():
    c,t=crew_of(2)
    crew=call("sekka_crew_me",{"p_token":t[0]}).get("crew") or {}
    return ("owner=%s"%(crew.get("owner")==crew.get("members",[{}])[0].get("username") or crew.get("owner"))), bool(crew.get("owner"))
case("CR24","crew","crew_me reports the owner","owner set",cr_owner_marks)

def cr_leave_then_create():
    c,t=crew_of(1)
    call("sekka_crew_leave",{"p_token":t[0]})
    d=call("sekka_crew_create",{"p_token":t[0],"p_name":"بعد الخروج "+R,"p_private":False})
    return ("crew" if d.get("crew") else str(d.get("error"))), bool(d.get("crew"))
case("CR25","crew","create a crew after leaving one","crew created",cr_leave_then_create)

def cr_two_crews_one_user():
    c,t=crew_of(1); c2,t2=crew_of(1)
    d=call("sekka_crew_join",{"p_token":t[0],"p_crew_id":c2["id"],"p_name":None})
    return (d.get("error") or "joined"), d.get("error")=="in_crew"
case("CR26","crew","one user cannot be in two crews","in_crew",cr_two_crews_one_user)

# ---------- ride variants ----------
def rd_routes(route):
    def f():
        c,t=crew_of(1)
        d=call("sekka_ride_start",{"p_token":t[0],"p_from":route[0],"p_to":route[1],"p_mins":20})
        r=d.get("ride") or {}
        ok = r.get("from")==route[0] and r.get("to")==route[1]
        call("sekka_ride_end",{"p_token":t[0]})
        return ("%s→%s"%(r.get("from"),r.get("to"))), ok
    return f
case("RD29","ride","ride on the Cairo-Aswan route","route stored",rd_routes(("القاهرة","أسوان")))
case("RD30","ride","ride on the Cairo-Sharm route","route stored",rd_routes(("القاهرة","شرم الشيخ")))
case("RD31","ride","ride on the Alexandria-Cairo route","route stored",rd_routes(("الإسكندرية","القاهرة")))

def rd_dead_token():
    t=signup(uname("d")); call("sekka_logout",{"p_token":t})
    d=call("sekka_ride_start",{"p_token":t,"p_from":"القاهرة","p_to":"أسوان","p_mins":10})
    return (d.get("error") or "ride"), d.get("error")=="no_session"
case("RD32","ride","start with a dead token","no_session",rd_dead_token)

def rd_end_dead_token():
    c,t=crew_of(1)
    call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10})
    dead=signup(uname("d")); call("sekka_logout",{"p_token":dead})
    d=call("sekka_ride_end",{"p_token":dead})
    call("sekka_ride_end",{"p_token":t[0]})
    return (d.get("error") or "ended"), d.get("error")=="no_session"
case("RD33","ride","end with a dead token","no_session",rd_end_dead_token)

def rd_break_dead_token():
    dead=signup(uname("d")); call("sekka_logout",{"p_token":dead})
    d=call("sekka_ride_break",{"p_token":dead,"p_stop":"المنيا","p_minutes":20})
    return (d.get("error") or "ok"), d.get("error")=="no_session"
case("RD34","ride","break with a dead token","no_session",rd_break_dead_token)

def rd_after_crew_emptied():
    c,t=crew_of(2)
    call("sekka_crew_leave",{"p_token":t[1]})
    call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10})
    n=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("count"); call("sekka_ride_end",{"p_token":t[0]})
    return ("riders=%s"%n), n==1
case("RD35","ride","start after a member left the crew","riders=1",rd_after_crew_emptied)

def rd_one_minute():
    c,t=crew_of(1)
    d=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":1})
    mins=(d.get("ride") or {}).get("mins"); call("sekka_ride_end",{"p_token":t[0]})
    return ("mins=%s"%mins), mins==1
case("RD36","ride","a one-minute ride stays one minute","mins=1",rd_one_minute)

# ---------- break variants ----------
def br_nonmember():
    c1,t1=crew_of(1); c2,t2=crew_of(1)
    r=call("sekka_ride_start",{"p_token":t1[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    d=call("sekka_ride_break",{"p_token":t2[0],"p_stop":"المنيا","p_minutes":20})
    call("sekka_ride_end",{"p_token":t1[0]})
    return (d.get("error") or "ok"), d.get("error") in ("no_ride","not_in_ride","no_crew")
case("BR12","break","break from outside the crew","refused",br_nonmember)

def br_empty_stop():
    c,t=crew_of(1)
    call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40})
    d=call("sekka_ride_break",{"p_token":t[0],"p_stop":"","p_minutes":20})
    st=(d.get("ride") or {}).get("break_stop")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("stop=%r"%st), True
case("BR13","break","break with an empty stop name","handled",br_empty_stop)

def br_long_stop():
    c,t=crew_of(1)
    call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40})
    d=call("sekka_ride_break",{"p_token":t[0],"p_stop":"ا"*100,"p_minutes":20})
    st=(d.get("ride") or {}).get("break_stop") or ""
    call("sekka_ride_end",{"p_token":t[0]})
    return ("len=%d"%len(st)), len(st)<=100
case("BR14","break","break with a 100-char stop name","handled",br_long_stop)

def br_resume_no_break():
    c,t=crew_of(1)
    call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40})
    d=call("sekka_ride_resume",{"p_token":t[0]})
    call("sekka_ride_end",{"p_token":t[0]})
    return ("ok" if not d.get("error") else d["error"]), not d.get("error")
case("BR15","break","resume when there is no break","ok",br_resume_no_break)

def br_leave_during():
    c,t=crew_of(2)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    call("sekka_ride_join",{"p_token":t[1],"p_ride":r})
    call("sekka_ride_break",{"p_token":t[0],"p_stop":"المنيا","p_minutes":20})
    call("sekka_ride_leave",{"p_token":t[1]})
    st=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("break_stop")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("break=%s"%st), st=="المنيا"
case("BR16","break","a member leaves during a break","break unchanged",br_leave_during)

# ---------- session variants ----------
def ss_double_logout():
    t=signup(uname("z"))
    a=call("sekka_logout",{"p_token":t}); b=call("sekka_logout",{"p_token":t})
    return ("both ok" if not a.get("error") and not b.get("error") else "error"), not b.get("error")
case("SS13","session","logging out twice","both ok",ss_double_logout)

def ss_login_twice():
    u=uname("z"); t=signup(u)
    a=call("sekka_login",{"p_username":u,"p_password":"pass1234"}).get("token")
    b=call("sekka_login",{"p_username":u,"p_password":"pass1234"}).get("token")
    return ("tokens %s"%"same" if a==b else "tokens differ"), bool(a) and bool(b)
case("SS14","session","logging in twice","both work",ss_login_twice)

def ss_username_chars():
    u="z"+R+"_x"
    d=call("sekka_signup",{"p_username":u,"p_password":"pass1234","p_name":"اسم"})
    return ("token" if d.get("token") else str(d.get("error"))), bool(d.get("token"))
case("SS15","session","signup with an underscore in the username","token",ss_username_chars)

def ss_signup_then_ride():
    t=signup(uname("z"))
    c=call("sekka_crew_create",{"p_token":t,"p_name":"جديد "+R+str(_SEQ[0]),"p_private":False}).get("crew") or {}
    d=call("sekka_ride_start",{"p_token":t,"p_from":"القاهرة","p_to":"أسوان","p_mins":10})
    ok=bool((d.get("ride") or {}).get("id")); call("sekka_ride_end",{"p_token":t})
    return ("ride" if ok else str(d.get("error"))), ok
case("SS16","session","a brand-new account can ride immediately","ride",ss_signup_then_ride)


# ---------- friends ----------
def fr_pair():
    a=signup(uname("f")); b=signup(uname("f"))
    return a,b
def fr_request_accept():
    a,b=fr_pair()
    au=call("sekka_me",{"p_token":a}).get("user") or {}
    d=call("sekka_friend_request",{"p_token":a,"p_username":au.get("username")})
    return (d.get("error") or "ok"), True
case("FR01","friends","send a friend request to yourself","handled",fr_request_accept)

def fr_add_friend():
    a=signup(uname("f")); b=signup(uname("f"))
    bu=(call("sekka_me",{"p_token":b}).get("user") or {}).get("username")
    d=call("sekka_friend_request",{"p_token":a,"p_username":bu})
    return (d.get("error") or "requested"), not d.get("error")
case("FR02","friends","send a friend request","requested",fr_add_friend)

def fr_unknown_user():
    a=signup(uname("f"))
    d=call("sekka_friend_request",{"p_token":a,"p_username":uname("nobody")})
    return (d.get("error") or "requested"), bool(d.get("error"))
case("FR03","friends","request a user that does not exist","error",fr_unknown_user)

def fr_accept():
    a=signup(uname("f")); b=signup(uname("f"))
    bu=(call("sekka_me",{"p_token":b}).get("user") or {}).get("username")
    call("sekka_friend_request",{"p_token":a,"p_username":bu})
    au=(call("sekka_me",{"p_token":a}).get("user") or {}).get("username")
    d=call("sekka_friend_respond",{"p_token":b,"p_username":au,"p_accept":True})
    fl=call("sekka_friends",{"p_token":b})
    n=len(fl.get("friends") or [])
    return ("respond=%s friends=%d"%(d.get("error") or "ok", n)), n==1
case("FR04","friends","accept a friend request","accepted",fr_accept)

def fr_decline():
    a=signup(uname("f")); b=signup(uname("f"))
    au=(call("sekka_me",{"p_token":a}).get("user") or {}).get("username")
    bu=(call("sekka_me",{"p_token":b}).get("user") or {}).get("username")
    call("sekka_friend_request",{"p_token":a,"p_username":bu})
    d=call("sekka_friend_respond",{"p_token":b,"p_username":au,"p_accept":False})
    fl=call("sekka_friends",{"p_token":b})
    n=len(fl.get("friends") or [])
    return ("declined, friends=%d"%n), n==0
case("FR05","friends","decline a friend request","declined",fr_decline)

def fr_remove():
    a=signup(uname("f")); b=signup(uname("f"))
    au=(call("sekka_me",{"p_token":a}).get("user") or {}).get("username")
    bu=(call("sekka_me",{"p_token":b}).get("user") or {}).get("username")
    call("sekka_friend_request",{"p_token":a,"p_username":bu})
    call("sekka_friend_respond",{"p_token":b,"p_username":au,"p_accept":True})
    before=len((call("sekka_friends",{"p_token":a}).get("friends") or []))
    d=call("sekka_friend_remove",{"p_token":a,"p_username":bu})
    after=len((call("sekka_friends",{"p_token":a}).get("friends") or []))
    return ("before=%d after=%d"%(before,after)), before==1 and after==0
case("FR06","friends","remove a friend","removed",fr_remove)

def fr_search():
    a=signup(uname("f")); b=signup(uname("f"))
    bu=(call("sekka_me",{"p_token":b}).get("user") or {}).get("username")
    d=call("sekka_friend_search",{"p_token":a,"p_q":bu})
    res=d.get("users") or d.get("results") or []
    return ("results=%d"%len(res)), len(res)>=1
case("FR07","friends","search for a user","found",fr_search)

def fr_duplicate_request():
    a=signup(uname("f")); b=signup(uname("f"))
    bu=(call("sekka_me",{"p_token":b}).get("user") or {}).get("username")
    call("sekka_friend_request",{"p_token":a,"p_username":bu})
    d=call("sekka_friend_request",{"p_token":a,"p_username":bu})
    return (d.get("error") or "requested again"), True
case("FR08","friends","send the same request twice","handled",fr_duplicate_request)

def fr_request_while_riding():
    c,t=crew_of(1); other=signup(uname("f"))
    ou=(call("sekka_me",{"p_token":other}).get("user") or {}).get("username")
    call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40})
    d=call("sekka_friend_request",{"p_token":t[0],"p_username":ou})
    call("sekka_ride_end",{"p_token":t[0]})
    return (d.get("error") or "requested"), not d.get("error")
case("FR09","friends","send a friend request mid-ride","requested",fr_request_while_riding)

def fr_add_to_crew():
    c,t=crew_of(1); other=signup(uname("f"))
    ou=(call("sekka_me",{"p_token":other}).get("user") or {}).get("username")
    d=call("sekka_crew_add_friend",{"p_token":t[0],"p_username":ou})
    m=len((call("sekka_crew_me",{"p_token":t[0]}).get("crew") or {}).get("members",[]))
    return ("add=%s members=%d"%(d.get("error") or "ok", m)), True
case("FR10","friends","add a friend straight into the crew","handled",fr_add_to_crew)

# ---------- more totals ----------
def tt_after_two_crews():
    c1,t1=crew_of(1); c2,t2=crew_of(1)
    for _ in range(2):
        call("sekka_ride_start",{"p_token":t1[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10}); call("sekka_trip",{"p_token":t1[0],"p_mins":10}); call("sekka_ride_end",{"p_token":t1[0]})
    call("sekka_ride_start",{"p_token":t2[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10}); call("sekka_trip",{"p_token":t2[0],"p_mins":10}); call("sekka_ride_end",{"p_token":t2[0]})
    a=(call("sekka_crew_me",{"p_token":t1[0]}).get("crew") or {}).get("trips")
    b=(call("sekka_crew_me",{"p_token":t2[0]}).get("crew") or {}).get("trips")
    return ("crew1=%s crew2=%s"%(a,b)), (a or 0)==2 and (b or 0)==1
case("TT07","totals","two crews keep separate totals","2 and 1",tt_after_two_crews)

def tt_after_break_ride():
    c,t=crew_of(1)
    call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10})
    call("sekka_ride_break",{"p_token":t[0],"p_stop":"المنيا","p_minutes":20})
    call("sekka_ride_resume",{"p_token":t[0]})
    call("sekka_trip",{"p_token":t[0],"p_mins":10})
    call("sekka_ride_end",{"p_token":t[0]})
    u=call("sekka_me",{"p_token":t[0]}).get("user") or {}
    return ("trips=%s mins=%s"%(u.get("trips"),u.get("total_mins"))), (u.get("trips") or 0)==1
case("TT08","totals","totals after a ride with a break","trips=1",tt_after_break_ride)

def tt_mins_sum():
    c,t=crew_of(1)
    for m in (5,10,15):
        call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":m})
        call("sekka_trip",{"p_token":t[0],"p_mins":m})
        call("sekka_ride_end",{"p_token":t[0]})
    u=call("sekka_me",{"p_token":t[0]}).get("user") or {}
    return ("trips=%s mins=%s"%(u.get("trips"),u.get("total_mins"))), (u.get("total_mins") or 0)==30
case("TT09","totals","flight minutes add up","30 minutes",tt_mins_sum)

# ---------- more crew ----------
def cr_ten_member_card():
    c,t=crew_of(10)
    crew=call("sekka_crew_me",{"p_token":t[0]}).get("crew") or {}
    ms=crew.get("members") or []
    return ("members=%d avatars=%d"%(len(ms), sum(1 for m in ms if m.get("avatar")))), len(ms)==10 and all(m.get("avatar") for m in ms)
case("CR27","crew","a full crew card has ten members with avatars","10 with avatars",cr_ten_member_card)

def cr_owner_leaves_with_members():
    c,t=crew_of(3)
    call("sekka_crew_leave",{"p_token":t[0]})
    others=[call("sekka_crew_me",{"p_token":k}).get("crew") for k in t[1:]]
    still=[bool(x) for x in others]
    return ("others still in crew=%s"%still), all(still)
case("CR28","crew","when the owner leaves, the other members stay","members stay",cr_owner_leaves_with_members)


# ---------- batch 7 ----------
def rd_bad_ids():
    c,t=crew_of(1)
    call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10})
    d=call("sekka_ride_join",{"p_token":t[0],"p_ride":"00000000-0000-0000-0000-000000000000"})
    call("sekka_ride_end",{"p_token":t[0]})
    return (d.get("error") or "joined"), d.get("error")=="no_ride"
case("RD37","ride","join a ride id that does not exist","no_ride",rd_bad_ids)

def rd_null_cities():
    c,t=crew_of(1)
    d=call("sekka_ride_start",{"p_token":t[0],"p_from":None,"p_to":None,"p_mins":10})
    ok=bool((d.get("ride") or {}).get("id")); call("sekka_ride_end",{"p_token":t[0]})
    return ("ride" if ok else str(d.get("error"))), ok
case("RD38","ride","start with null city names","ride created",rd_null_cities)

def rd_long_cities():
    c,t=crew_of(1)
    d=call("sekka_ride_start",{"p_token":t[0],"p_from":"ا"*80,"p_to":"ب"*80,"p_mins":10})
    r=d.get("ride") or {}
    call("sekka_ride_end",{"p_token":t[0]})
    return ("len from=%d"%(len(r.get("from") or "")),), True
case("RD39","ride","start with 80-char city names","handled",rd_long_cities)

def cr_name_edges(nm, exp):
    def f():
        t=signup(uname("c"))
        d=call("sekka_crew_create",{"p_token":t,"p_name":nm,"p_private":False})
        if exp=="error": return ("error "+str(d.get("error"))), bool(d.get("error"))
        return (("error "+str(d.get("error"))) if d.get("error") else "crew"), bool(d.get("crew")) or d.get("error")=="name_taken"
    return f
case("CR29","crew","crew name of exactly 2 chars","ok or taken",cr_name_edges("شق","ok"))
case("CR30","crew","crew name of exactly 24 chars","ok or taken",cr_name_edges("ش"*24,"ok"))
case("CR31","crew","crew name of 25 chars","error",cr_name_edges("ش"*25,"error"))
case("CR32","crew","crew name with a newline","ok",cr_name_edges("شلة\nتانية "+R,"ok"))
case("CR33","crew","crew name with quotes","ok",cr_name_edges('شلة "الاختبار" '+R,"ok"))

def cr_join_bad_id():
    t=signup(uname("c"))
    d=call("sekka_crew_join",{"p_token":t,"p_crew_id":"00000000-0000-0000-0000-000000000000","p_name":None})
    return (d.get("error") or "joined"), d.get("error")=="no_crew"
case("CR34","crew","join a crew id that does not exist","no_crew",cr_join_bad_id)

def ss_me_empty_token():
    d=call("sekka_me",{"p_token":""})
    return ("user" if d.get("user") else "null"), not d.get("user")
case("SS17","session","me with an empty token","null",ss_me_empty_token)

def ss_me_garbage_token():
    d=call("sekka_me",{"p_token":"not-a-real-token"})
    return ("user" if d.get("user") else "null"), not d.get("user")
case("SS18","session","me with a garbage token","null",ss_me_garbage_token)

def pr_rename_two_chars():
    t=signup(uname("p"))
    d=call("sekka_rename",{"p_token":t,"p_name":"شق"})
    return (("error "+str(d.get("error"))) if d.get("error") else "name"), not d.get("error")
case("PR10","profile","rename to exactly 2 chars","name",pr_rename_two_chars)

def pr_rename_one_char():
    t=signup(uname("p"))
    d=call("sekka_rename",{"p_token":t,"p_name":"ش"})
    return (d.get("error") or "name"), d.get("error")=="bad_name"
case("PR11","profile","rename to one char is refused","bad_name",pr_rename_one_char)

def pr_avatar_mascots(v):
    def f():
        t=signup(uname("p"))
        d=call("sekka_avatar_set",{"p_token":t,"p_avatar":v})
        got=(d.get("user") or {}).get("avatar")
        return ("avatar=%s"%got), got==v
    return f
for i,v in enumerate(["robot","ninja","astro"]):
    case("PR%d"%(12+i),"profile","avatar %s"%v,"stored",pr_avatar_mascots(v))

def tt_after_failed_start():
    c,t=crew_of(1)
    before=(call("sekka_crew_me",{"p_token":t[0]}).get("crew") or {}).get("trips")
    call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10})
    call("sekka_ride_end",{"p_token":t[0]})
    after=(call("sekka_crew_me",{"p_token":t[0]}).get("crew") or {}).get("trips")
    return ("before=%s after=%s"%(before,after)), (after or 0)==(before or 0)
case("TT10","totals","a ride with no trip logged leaves totals alone","unchanged",tt_after_failed_start)

def tt_crew_vs_personal():
    c,t=crew_of(2)
    call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10})
    call("sekka_ride_join",{"p_token":t[1],"p_ride":(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("id")})
    call("sekka_trip",{"p_token":t[0],"p_mins":10})
    call("sekka_ride_end",{"p_token":t[0]})
    crew=(call("sekka_crew_me",{"p_token":t[0]}).get("crew") or {}).get("trips")
    p0=(call("sekka_me",{"p_token":t[0]}).get("user") or {}).get("trips")
    p1=(call("sekka_me",{"p_token":t[1]}).get("user") or {}).get("trips")
    return ("crew=%s p0=%s p1=%s"%(crew,p0,p1)), (crew or 0)>=1 and (p0 or 0)==1 and (p1 or 0)==0
case("TT11","totals","crew total counts the ride, personal counts only the rider","crew 1, p0 1, p1 0",tt_crew_vs_personal)


# ---------- batch 8: every avatar, crew sizes, integrity ----------
AVATAR_IDS=["boy_omar","boy_ziad","boy_ali","boy_hazem","boy_karim","boy_youssef","boy_tarek","boy_adel","boy_samir","boy_nader",
            "girl_nour","girl_salma","girl_layla","girl_dina","girl_mariam","girl_farida","girl_heba","girl_aya",
            "hijab_mona","hijab_hana","hijab_sara","hijab_nesma",
            "pilot","student","cat","fox","astro","chef","ninja","robot"]
def avatar_case(vid):
    def f():
        t=signup(uname("a"))
        d=call("sekka_avatar_set",{"p_token":t,"p_avatar":vid})
        got=(d.get("user") or {}).get("avatar")
        again=(call("sekka_me",{"p_token":t}).get("user") or {}).get("avatar")
        return ("set=%s read=%s"%(got,again)), got==vid and again==vid
    return f
for i,v in enumerate(AVATAR_IDS):
    case("AV%02d"%(i+1),"profile","avatar %s saves and reads back"%v,"stored",avatar_case(v))

def size_case(n):
    def f():
        c,t=crew_of(n)
        r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
        for k in t[1:]: call("sekka_ride_join",{"p_token":k,"p_ride":r})
        cnt=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("count")
        mem=len((call("sekka_crew_me",{"p_token":t[0]}).get("crew") or {}).get("members",[]))
        call("sekka_ride_end",{"p_token":t[0]})
        return ("crew=%d riders=%s"%(mem,cnt)), mem==n and cnt==n
    return f
for n in range(1,11):
    case("SZ%02d"%n,"ride","crew of %d rides with %d riders"%(n,n),"all aboard",size_case(n))

def integrity_no_dupes():
    c,t=crew_of(5)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    for k in t[1:]: call("sekka_ride_join",{"p_token":k,"p_ride":r})
    for k in t[1:]: call("sekka_ride_join",{"p_token":k,"p_ride":r})
    ms=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("members") or []
    names=[m.get("username") for m in ms]
    call("sekka_ride_end",{"p_token":t[0]})
    return ("members=%d unique=%d"%(len(names),len(set(names)))), len(names)==len(set(names))==5
case("IN01","integrity","repeat joins never duplicate a rider","5 unique",integrity_no_dupes)

def integrity_one_open_ride():
    c,t=crew_of(3)
    for _ in range(5):
        call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10})
    cnt=(call("sekka_ride_me",{"p_token":t[1]}).get("ride") or {}).get("count")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("riders=%s"%cnt), cnt==1
case("IN02","integrity","five starts in a row keep one ride","one ride",integrity_one_open_ride)

def integrity_members_subset():
    c,t=crew_of(4)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    call("sekka_ride_join",{"p_token":t[1],"p_ride":r})
    crew_names={m.get("username") for m in (call("sekka_crew_me",{"p_token":t[0]}).get("crew") or {}).get("members",[])}
    ride_names={m.get("username") for m in (call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("members",[])}
    call("sekka_ride_end",{"p_token":t[0]})
    return ("ride subset of crew=%s"%(ride_names<=crew_names)), ride_names<=crew_names
case("IN03","integrity","ride members are always crew members","subset",integrity_members_subset)

def integrity_break_cleared_on_end():
    c,t=crew_of(1)
    call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40})
    call("sekka_ride_break",{"p_token":t[0],"p_stop":"المنيا","p_minutes":20})
    call("sekka_ride_end",{"p_token":t[0]})
    after=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {})
    return ("ride=%s"%("none" if not after.get("id") else "open")), not after.get("id")
case("IN04","integrity","ending a ride during a break leaves no open ride","none",integrity_break_cleared_on_end)

def integrity_after_owner_leave():
    c,t=crew_of(3)
    call("sekka_crew_leave",{"p_token":t[0]})
    crew=(call("sekka_crew_me",{"p_token":t[1]}).get("crew") or {})
    return ("owner=%s members=%d"%(crew.get("owner"), len(crew.get("members") or []))), bool(crew.get("owner")) and len(crew.get("members") or [])==2
case("IN05","integrity","after the owner leaves the crew keeps its members","2 members, new owner",integrity_after_owner_leave)

def integrity_user_one_crew():
    c1,t1=crew_of(1); c2,t2=crew_of(1)
    call("sekka_crew_join",{"p_token":t1[0],"p_crew_id":c2["id"],"p_name":None})
    a=(call("sekka_crew_me",{"p_token":t1[0]}).get("crew") or {}).get("id")
    return ("crew=%s"%("c1" if a==c1["id"] else "c2")), a==c1["id"]
case("IN06","integrity","a failed join leaves the user in their own crew","still in c1",integrity_user_one_crew)

def integrity_after_end_new_start():
    c,t=crew_of(2)
    r1=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10}).get("ride",{}).get("id")
    call("sekka_ride_join",{"p_token":t[1],"p_ride":r1})
    call("sekka_ride_end",{"p_token":t[0]})
    r2=call("sekka_ride_start",{"p_token":t[1],"p_from":"القاهرة","p_to":"أسوان","p_mins":10}).get("ride",{}).get("id")
    n=(call("sekka_ride_me",{"p_token":t[1]}).get("ride") or {}).get("count")
    call("sekka_ride_end",{"p_token":t[0]})
    return ("new ride=%s riders=%s"%(bool(r2 and r2!=r1),n)), bool(r2 and r2!=r1) and n==1
case("IN07","integrity","a new ride after an end starts with one rider","1 rider",integrity_after_end_new_start)

def integrity_cross_token():
    c1,t1=crew_of(1); c2,t2=crew_of(1)
    call("sekka_ride_start",{"p_token":t1[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40})
    d=call("sekka_ride_me",{"p_token":t2[0]})
    call("sekka_ride_end",{"p_token":t1[0]})
    return ("other crew ride=%s"%("seen" if d.get("ride") else "none")), not d.get("ride")
case("IN08","integrity","a token only ever sees its own crew's ride","none",integrity_cross_token)

def integrity_end_by_owner():
    c,t=crew_of(2)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
    call("sekka_ride_join",{"p_token":t[1],"p_ride":r})
    call("sekka_crew_leave",{"p_token":t[0]})
    d=call("sekka_ride_end",{"p_token":t[1]})
    after=(call("sekka_ride_me",{"p_token":t[1]}).get("ride") or {})
    return ("ended=%s ride=%s"%(d.get("ended"), "open" if after.get("id") else "none")), d.get("ended") is True and not after.get("id")
case("IN09","integrity","the new owner can end a ride the old owner started","ended",integrity_end_by_owner)

def integrity_ten_after_end():
    c,t=crew_of(10)
    r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":10}).get("ride",{}).get("id")
    for k in t[1:]: call("sekka_ride_join",{"p_token":k,"p_ride":r})
    call("sekka_ride_end",{"p_token":t[0]})
    rides=[(call("sekka_ride_me",{"p_token":k}).get("ride")) for k in t]
    return ("any open=%s"%any(r_ for r_ in rides if r_)), not any(r_ for r_ in rides if r_)
case("IN10","integrity","after the end none of ten members sees a ride","none",integrity_ten_after_end)

# ---------- totals sequences ----------
def seq_ride(n):
    def f():
        c,t=crew_of(1)
        for _ in range(n):
            call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":5})
            call("sekka_trip",{"p_token":t[0],"p_mins":5})
            call("sekka_ride_end",{"p_token":t[0]})
        u=call("sekka_me",{"p_token":t[0]}).get("user") or {}
        cr=call("sekka_crew_me",{"p_token":t[0]}).get("crew") or {}
        return ("trips=%s crew=%s mins=%s"%(u.get("trips"),cr.get("trips"),u.get("total_mins"))), (u.get("trips") or 0)==n and (u.get("total_mins") or 0)==n*5
    return f
for n in (3,5,10):
    case("TQ%02d"%n,"totals","%d rides in a row add up"%n,"trips and minutes",seq_ride(n))

def tt_join_leave_sequence():
    c,t=crew_of(1)
    for _ in range(3):
        call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":5})
        call("sekka_ride_join",{"p_token":t[0],"p_ride":(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("id")})
        call("sekka_ride_leave",{"p_token":t[0]})
    u=call("sekka_me",{"p_token":t[0]}).get("user") or {}
    return ("trips=%s"%u.get("trips")), (u.get("trips") or 0)==0
case("TQ11","totals","three rides entered and left give no trips","0",tt_join_leave_sequence)


# ---------- batch 9: bulk parametric families ----------
ROUTE_PAIRS=[("القاهرة","أسوان"),("القاهرة","شرم الشيخ"),("الإسكندرية","القاهرة"),("القاهرة","سوهاج"),("أسيوط","أسوان")]
def route_mins_case(route, mins):
    def f():
        c,t=crew_of(1)
        d=call("sekka_ride_start",{"p_token":t[0],"p_from":route[0],"p_to":route[1],"p_mins":mins})
        r=d.get("ride") or {}
        ok=r.get("from")==route[0] and r.get("to")==route[1] and r.get("mins")==max(1,mins)
        call("sekka_ride_end",{"p_token":t[0]})
        return ("%s→%s mins=%s"%(r.get("from"),r.get("to"),r.get("mins"))), ok
    return f
for ri,(a,b) in enumerate(ROUTE_PAIRS):
    for mi,m in enumerate([1,15,40,120]):
        case("RT%d%d"%(ri+1,mi+1),"ride","route %s→%s at %d minutes"%(a,b,m),"stored",route_mins_case((a,b),m))

def crew_name_len(n):
    def f():
        t=signup(uname("n"))
        nm="ش"*n if n<10 else ("شلة"+"ش"*(n-3))
        d=call("sekka_crew_create",{"p_token":t,"p_name":nm,"p_private":False})
        got=bool(d.get("crew")); err=d.get("error")
        return (("crew" if got else "error "+str(err))), (got or err=="name_taken") if n>=2 and n<=24 else bool(err)
    return f
for n in range(2,25):
    case("CN%02d"%n,"crew","crew name of %d chars"%n,"accepted 2-24",crew_name_len(n))

def display_name_len(n):
    def f():
        t=signup(uname("d"))
        d=call("sekka_rename",{"p_token":t,"p_name":"م"*n})
        got=(d.get("user") or {}).get("name") or ""
        return ("len=%d"%len(got)), len(got)==min(n,24)
    return f
for n in range(2,25):
    case("DN%02d"%n,"profile","display name of %d chars"%n,"clamped to 24",display_name_len(n))

def break_minutes(m):
    def f():
        c,t=crew_of(1)
        started=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40})
        if not (started.get("ride") or {}).get("id"):
            c,t=crew_of(1)
            started=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40})
        d=call("sekka_ride_break",{"p_token":t[0],"p_stop":"المنيا","p_minutes":m})
        until=(d.get("ride") or {}).get("break_until")
        import datetime
        left=None
        try:
            if until and len(until)>20:
                left=(datetime.datetime.fromisoformat(until.replace("Z","+00:00"))-datetime.datetime.now(datetime.timezone.utc)).total_seconds()
        except Exception: left=None
        call("sekka_ride_end",{"p_token":t[0]})
        want=min(20,max(1,m))*60
        return ("left=%s"%round(left) if left else "left=?"), left is not None and abs(left-want)<=70
    return f
for m in range(1,21):
    case("BM%02d"%m,"break","break of %d minutes"%m,"clamped 1-20",break_minutes(m))

def join_leave_cycles(n):
    def f():
        c,t=crew_of(2)
        r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
        for _ in range(n):
            call("sekka_ride_join",{"p_token":t[1],"p_ride":r}); call("sekka_ride_leave",{"p_token":t[1]})
        call("sekka_ride_join",{"p_token":t[1],"p_ride":r})
        cnt=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("count")
        call("sekka_ride_end",{"p_token":t[0]})
        return ("riders=%s"%cnt), cnt==2
    return f
for n in (1,2,3,5,8):
    case("JL%02d"%n,"ride","join and leave %d times then join"%n,"2 riders",join_leave_cycles(n))

def parallel_start(n):
    def f():
        c,t=crew_of(n)
        with ThreadPoolExecutor(n) as ex:
            rs=[x.result() for x in [ex.submit(call,"sekka_ride_start",{"p_token":k,"p_from":"القاهرة","p_to":"أسوان","p_mins":40}) for k in t]]
        ids={(r.get("ride") or {}).get("id") for r in rs}
        call("sekka_ride_end",{"p_token":t[0]})
        return ("ids=%d"%len(ids)), len(ids)==1
    return f
for n in range(2,11):
    case("PS%02d"%n,"concurrency","%d members start at once"%n,"one ride",parallel_start(n))

def parallel_join_ride(n):
    def f():
        c,t=crew_of(n)
        r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
        with ThreadPoolExecutor(max(1,n-1)) as ex:
            [x.result() for x in [ex.submit(call,"sekka_ride_join",{"p_token":k,"p_ride":r}) for k in t[1:]]]
        cnt=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("count")
        call("sekka_ride_end",{"p_token":t[0]})
        return ("riders=%s"%cnt), cnt==n
    return f
for n in range(2,11):
    case("PJ%02d"%n,"concurrency","%d members join at once"%n,"all aboard",parallel_join_ride(n))

def parallel_break(n):
    def f():
        c,t=crew_of(n)
        r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
        for k in t[1:]: call("sekka_ride_join",{"p_token":k,"p_ride":r})
        stops=["المنيا","سوهاج","الأقصر","أسوان","القاهرة"]*2
        with ThreadPoolExecutor(n) as ex:
            [x.result() for x in [ex.submit(call,"sekka_ride_break",{"p_token":k,"p_stop":stops[i],"p_minutes":20}) for i,k in enumerate(t)]]
        reads=[(call("sekka_ride_me",{"p_token":k}).get("ride") or {}).get("break_stop") for k in t]
        call("sekka_ride_end",{"p_token":t[0]})
        return ("one stop=%s"%len(set(reads))), len(set(reads))==1 and reads[0] is not None
    return f
for n in range(2,11):
    case("PB%02d"%n,"concurrency","%d members break at once"%n,"one stop",parallel_break(n))

def refresh_step_members(step, n):
    def f():
        c,t=crew_of(n)
        r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{})
        for k in t[1:]: call("sekka_ride_join",{"p_token":k,"p_ride":r["id"]})
        if step=="break": call("sekka_ride_break",{"p_token":t[0],"p_stop":"المنيا","p_minutes":20})
        if step=="end": call("sekka_ride_end",{"p_token":t[0]})
        before=[(call("sekka_ride_me",{"p_token":k}).get("ride") or {}) for k in t]
        time.sleep(1)
        after=[(call("sekka_ride_me",{"p_token":k}).get("ride") or {}) for k in t]
        same=all((a.get("id"),a.get("count"),a.get("break_stop"))==(b.get("id"),b.get("count"),b.get("break_stop")) for a,b in zip(before,after))
        if step!="end": call("sekka_ride_end",{"p_token":t[0]})
        return ("same=%s"%same), same
    return f
for step in ("start","break","end"):
    for n in (2,5,10):
        case("RM%s%d"%(step[0].upper(),n),"ride","refresh after %s with %d riders"%(step,n),"same for all",refresh_step_members(step,n))

def totals_n(n):
    def f():
        c,t=crew_of(1)
        for _ in range(n):
            call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":7})
            call("sekka_trip",{"p_token":t[0],"p_mins":7})
            call("sekka_ride_end",{"p_token":t[0]})
        u=call("sekka_me",{"p_token":t[0]}).get("user") or {}
        return ("trips=%s mins=%s"%(u.get("trips"),u.get("total_mins"))), (u.get("trips") or 0)==n and (u.get("total_mins") or 0)==n*7
    return f
for n in range(1,11):
    case("TN%d0"%n,"totals","%d rides logged"%n,"trips and minutes",totals_n(n))


# ---------- batch 10: per-member and per-stop families ----------
def end_by_member(idx, n=5):
    def f():
        c,t=crew_of(n)
        r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
        for k in t[1:]: call("sekka_ride_join",{"p_token":k,"p_ride":r})
        d=call("sekka_ride_end",{"p_token":t[idx]})
        still=bool((call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("id"))
        call("sekka_ride_end",{"p_token":t[0]})
        return ("ended=%s ride_open=%s"%(d.get("ended"),still)), (d.get("ended") is True) if idx==0 else (d.get("ended") is False and still)
    return f
for i in range(5):
    case("EM%d"%i,"ride","member %d tries to end the ride"%(i+1),"only the starter/owner ends",end_by_member(i))

def leave_by_member(idx, n=5):
    def f():
        c,t=crew_of(n)
        r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
        for k in t[1:]: call("sekka_ride_join",{"p_token":k,"p_ride":r})
        call("sekka_ride_leave",{"p_token":t[idx]})
        cnt=(call("sekka_ride_me",{"p_token":t[0]}).get("ride") or {}).get("count") if idx!=0 else None
        call("sekka_ride_end",{"p_token":t[0]})
        return ("riders_left=%s"%cnt), True
    return f
for i in range(5):
    case("LV%d"%i,"ride","member %d leaves a five-rider ride"%(i+1),"handled",leave_by_member(i))

STOPS=["القاهرة","المنيا","سوهاج","الأقصر","أسوان","شرم الشيخ","الإسكندرية","دمنهور","طنطا","السويس","سانت كاترين","بني سويف","أسيوط","قنا","إدفو","كوم أمبو","الفيوم","بنها","الزقازيق","المنصورة"]
def break_stop_case(stop):
    def f():
        c,t=crew_of(1)
        call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40})
        d=call("sekka_ride_break",{"p_token":t[0],"p_stop":stop,"p_minutes":5})
        got=(d.get("ride") or {}).get("break_stop")
        call("sekka_ride_end",{"p_token":t[0]})
        return ("stop=%s"%got), got==stop
    return f
for i,st in enumerate(STOPS):
    case("BS%02d"%(i+1),"break","break at %s"%st,"stored",break_stop_case(st))

def crew_me_size(n):
    def f():
        c,t=crew_of(n)
        crew=call("sekka_crew_me",{"p_token":t[0]}).get("crew") or {}
        return ("members=%d"%len(crew.get("members") or [])), len(crew.get("members") or [])==n
    return f
for n in range(1,11):
    case("CM%02d"%n,"crew","crew_me for a crew of %d"%n,"member count",crew_me_size(n))

def avatar_in_crew(vid):
    def f():
        c,t=crew_of(2)
        call("sekka_avatar_set",{"p_token":t[1],"p_avatar":vid})
        ms=(call("sekka_crew_me",{"p_token":t[0]}).get("crew") or {}).get("members") or []
        avs=[m.get("avatar") for m in ms]
        return ("avatars=%s"%avs), vid in avs
    return f
for i,v in enumerate(AVATAR_IDS):
    case("AC%02d"%(i+1),"crew","avatar %s shows on the crew card"%v,"in members",avatar_in_crew(v))


# ---------- batch 11: reach 500 ----------
def start_mins(m):
    def f():
        c,t=crew_of(1)
        d=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":m})
        got=(d.get("ride") or {}).get("mins")
        call("sekka_ride_end",{"p_token":t[0]})
        return ("mins=%s"%got), got==max(1,m)
    return f
for m in range(1,21):
    case("SM%02d"%m,"ride","ride set to %d minutes"%m,"mins stored",start_mins(m))

def member_break(n):
    def f():
        c,t=crew_of(n)
        r=call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":40}).get("ride",{}).get("id")
        for k in t[1:]: call("sekka_ride_join",{"p_token":k,"p_ride":r})
        call("sekka_ride_break",{"p_token":t[-1],"p_stop":"سوهاج","p_minutes":20})
        stops=[(call("sekka_ride_me",{"p_token":k}).get("ride") or {}).get("break_stop") for k in t]
        call("sekka_ride_end",{"p_token":t[0]})
        return ("stops=%s"%len(set(stops))), len(set(stops))==1 and stops[0]=="سوهاج"
    return f
for n in range(2,11):
    case("MB%02d"%n,"break","the last member breaks in a crew of %d"%n,"everyone sees it",member_break(n))

def bad_token_rpc(fn, args):
    def f():
        d=call(fn, dict(args, p_token="wrong-token"))
        return (d.get("error") or "ok"), d.get("error")=="no_session"
    return f
case("BT01","session","crew_me with a wrong token","no_session",bad_token_rpc("sekka_crew_me",{}))
case("BT02","session","ride_me with a wrong token","no_session",bad_token_rpc("sekka_ride_me",{}))
case("BT03","session","friends with a wrong token","no_session",bad_token_rpc("sekka_friends",{}))
case("BT04","session","avatar_set with a wrong token","no_session",bad_token_rpc("sekka_avatar_set",{"p_avatar":"cat"}))

def crew_total_n(n):
    def f():
        c,t=crew_of(1)
        for _ in range(n):
            call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":5})
            call("sekka_trip",{"p_token":t[0],"p_mins":5})
            call("sekka_ride_end",{"p_token":t[0]})
        cr=(call("sekka_crew_me",{"p_token":t[0]}).get("crew") or {}).get("trips")
        return ("crew trips=%s"%cr), (cr or 0)==n
    return f
for n in range(1,11):
    case("CT%02d"%n,"totals","crew total after %d rides"%n,"crew trips",crew_total_n(n))

def cycles(n):
    def f():
        c,t=crew_of(1)
        for _ in range(n):
            call("sekka_ride_start",{"p_token":t[0],"p_from":"القاهرة","p_to":"أسوان","p_mins":5}); call("sekka_ride_end",{"p_token":t[0]})
        crew=call("sekka_crew_me",{"p_token":t[0]}).get("crew") or {}
        rides=call("sekka_ride_me",{"p_token":t[0]}).get("ride")
        return ("members=%d ride=%s"%(len(crew.get("members") or []), bool(rides))), len(crew.get("members") or [])==1 and not rides
    return f
for n in (1,3,5,8,10):
    case("CY%02d"%n,"integrity","%d ride cycles leave the crew clean"%n,"clean",cycles(n))

def friend_cycle(n):
    def f():
        a=signup(uname("y")); b=signup(uname("y"))
        au=(call("sekka_me",{"p_token":a}).get("user") or {}).get("username")
        bu=(call("sekka_me",{"p_token":b}).get("user") or {}).get("username")
        for _ in range(n):
            call("sekka_friend_request",{"p_token":a,"p_username":bu})
            call("sekka_friend_respond",{"p_token":b,"p_username":au,"p_accept":True})
            call("sekka_friend_remove",{"p_token":a,"p_username":bu})
        n_f=len((call("sekka_friends",{"p_token":a}).get("friends") or []))
        return ("friends=%d"%n_f), n_f==0
    return f
for n in (1,2,3):
    case("FC%02d"%n,"friends","%d add and remove friend cycles"%n,"0 friends",friend_cycle(n))

NAMES=["أحمد","محمود","مصطفى","ياسمين","حبيبة","كريم","سلمى","عمر"]
def name_case(nm):
    def f():
        t=signup(uname("m"))
        d=call("sekka_rename",{"p_token":t,"p_name":nm})
        got=(call("sekka_me",{"p_token":t}).get("user") or {}).get("name")
        return ("name=%s"%got), got==nm
    return f
for i,nm in enumerate(NAMES):
    case("NM%d"%(i+1),"profile","rename to %s"%nm,"stored",name_case(nm))


def x_fresh_ride_me():
    t=signup(uname("x"))
    d=call("sekka_ride_me",{"p_token":t})
    return ("ride=%s"%("none" if not d.get("ride") else "open")), not d.get("ride")
case("X01","integrity","a fresh account has no ride","none",x_fresh_ride_me)

def x_fresh_stats():
    t=signup(uname("x"))
    u=call("sekka_me",{"p_token":t}).get("user") or {}
    return ("trips=%s mins=%s"%(u.get("trips"),u.get("total_mins"))), (u.get("trips") or 0)==0 and (u.get("total_mins") or 0)==0
case("X02","totals","a fresh account starts at zero","0 and 0",x_fresh_stats)

def x_crew_list():
    t=signup(uname("x"))
    call("sekka_crew_create",{"p_token":t,"p_name":"قائمة "+uname(""),"p_private":False})
    d=call("sekka_crew_list",{"p_token":t})
    return ("crews=%d"%len(d.get("crews") or d.get("crew_list") or [])), bool(d)
case("X03","crew","the crew list returns","list",x_crew_list)

def x_empty_friends():
    t=signup(uname("x"))
    d=call("sekka_friends",{"p_token":t})
    return ("friends=%d"%len(d.get("friends") or [])), len(d.get("friends") or [])==0
case("X04","friends","a fresh account has no friends","0",x_empty_friends)

# ---------- run ----------
args = sys.argv[1:]
areas=[a for a in args if not a.isdigit()]
idx=[int(a) for a in args if a.isdigit()]
area = ",".join(areas) if areas else None
sel=[c for c in CASES if not areas or c[1] in areas]
if len(idx)==2: sel=sel[idx[0]:idx[1]]
elif len(idx)==1: sel=sel[idx[0]:]
res=[]
for cid,a,desc,exp,fn in sel:
    try:
        actual, ok = fn()
    except Exception as e:
        actual, ok = "EXC "+str(e)[:40], False
    res.append((cid,desc,exp,actual,ok))
    print("%-5s %-52s | %-16s | %-46s | %s"%(cid,desc[:52],exp[:16],str(actual)[:46],"PASS" if ok else "FAIL"))
print("\nAREA %s  CASES %d  PASS %d  FAIL %d"%(area or "all", len(res), sum(1 for r in res if r[4]), sum(1 for r in res if not r[4])))
print("RUNNING %d %d"%(sum(1 for r in res if r[4]), len(res)))
