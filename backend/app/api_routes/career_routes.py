from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.api.dependencies import get_current_user
from app.core.database import get_db
from app.integrations.ai.provider import get_ai_provider
from app.models.entities import (
    CareerGoal,
    CareerProfile,
    LearningRoadmap,
    Memory,
    RoadmapMilestone,
    Skill,
    StudyResource,
    Subject,
    User,
    UserSkill,
)
from app.schemas.career import (
    CareerCompareRequest,
    CareerGoalCreateV2,
    CareerGoalOutV2,
    CareerGoalUpdateV2,
    CareerGuidanceRequest,
    CareerProfileOut,
    CareerProfileUpdate,
    CareerSkillCreate,
    CareerSkillOut,
    CareerSkillUpdate,
    MilestoneCreate,
    MilestoneOut,
    MilestoneUpdate,
    RoadmapGenerateRequest,
    RoadmapOut,
    RoadmapStageItem,
    RoadmapUpdate,
)

router = APIRouter(prefix="/career", tags=["career"])

PROFICIENCY_PCT = {"beginner": 25, "developing": 50, "intermediate": 75, "advanced": 95}

CAREER_CATALOG = [
    {
        "id": "full-stack-developer",
        "title": "Full Stack Software Developer",
        "category": "Technology",
        "short_description": "Designs and builds web applications across frontend interfaces, backend APIs, and databases.",
        "responsibilities": ["Build accessible UI components", "Design REST APIs & data models", "Write automated tests"],
        "relevant_subjects": ["DBMS", "Operating Systems", "Software Engineering", "Computer Networks"],
        "useful_skills": ["TypeScript", "React", "Python / FastAPI", "SQL", "Git"],
        "education_pathways": ["B.Tech / B.Sc in CS/IT or equivalent self-paced portfolio projects"],
        "beginner_opportunities": ["Build a personal task tracker", "Contribute to student open-source clubs"],
        "related_fields": ["Backend Engineer", "Frontend Engineer", "Cloud Engineer"],
        "future_specializations": ["Distributed Systems", "Developer Platforms", "AI Application Engineering"],
        "note": "Educational overview only; career paths evolve and can be changed anytime.",
    },
    {
        "id": "data-ml-engineer",
        "title": "Data & Machine Learning Engineer",
        "category": "Science and research",
        "short_description": "Applies statistics, data pipelines, and machine learning models to solve analytical problems.",
        "responsibilities": ["Clean and explore datasets", "Train and evaluate models", "Document model assumptions"],
        "relevant_subjects": ["Linear Algebra", "Probability & Statistics", "DBMS", "Python Programming"],
        "useful_skills": ["Python", "SQL", "Statistics", "Data Visualization"],
        "education_pathways": ["Undergraduate STEM degree or applied data science coursework"],
        "beginner_opportunities": ["Analyze public university or civic datasets", "Implement regression from scratch"],
        "related_fields": ["Data Analyst", "Research Scientist"],
        "future_specializations": ["Applied NLP", "MLOps", "Scientific Computing"],
        "note": "Educational overview only; verify formal degree prerequisites with official institutions.",
    },
    {
        "id": "product-ux-designer",
        "title": "Product & UX Designer",
        "category": "Design and creative fields",
        "short_description": "Researches user needs and crafts intuitive, accessible digital experiences.",
        "responsibilities": ["Conduct user interviews", "Design wireframes and prototypes", "Run usability reviews"],
        "relevant_subjects": ["Human-Computer Interaction", "Visual Design", "Psychology"],
        "useful_skills": ["Wireframing", "Accessibility (WCAG)", "Prototyping", "User Research"],
        "education_pathways": ["Design/HCI degree or interdisciplinary portfolio"],
        "beginner_opportunities": ["Redesign a campus club workflow", "Audit an app for accessibility"],
        "related_fields": ["UX Researcher", "Design Systems Engineer"],
        "future_specializations": ["Design Systems", "Inclusive Design"],
        "note": "Educational overview only; career paths can change as your interests grow.",
    },
    {
        "id": "systems-embedded-engineer",
        "title": "Systems & Embedded Engineer",
        "category": "Engineering",
        "short_description": "Works close to hardware, operating systems, and real-time performance-critical software.",
        "responsibilities": ["Optimize memory and concurrency", "Build firmware or OS tooling", "Debug hardware interfaces"],
        "relevant_subjects": ["Operating Systems", "Computer Architecture", "Digital Logic"],
        "useful_skills": ["C / C++", "Linux", "Concurrency", "Networking"],
        "education_pathways": ["Electrical, Electronics, or Computer Engineering"],
        "beginner_opportunities": ["Write a simple shell in C", "Build a microcontroller sensor project"],
        "related_fields": ["Robotics Engineer", "Site Reliability Engineer"],
        "future_specializations": ["Embedded AI", "Kernel Engineering"],
        "note": "Educational overview only; verify institution requirements directly.",
    },
    {
        "id": "product-business-analyst",
        "title": "Product & Business Analyst",
        "category": "Business and management",
        "short_description": "Bridges user needs, product metrics, and cross-functional team execution.",
        "responsibilities": ["Define product requirements", "Analyze user feedback", "Coordinate milestones"],
        "relevant_subjects": ["Economics", "Statistics", "Software Project Management"],
        "useful_skills": ["SQL", "Structured Communication", "Experiment Design"],
        "education_pathways": ["Business, Engineering, or Interdisciplinary degrees"],
        "beginner_opportunities": ["Lead a college hackathon team", "Write a product teardown"],
        "related_fields": ["Associate Product Manager", "Operations Analyst"],
        "future_specializations": ["EdTech Product Strategy", "Technical Product Management"],
        "note": "Educational overview only; no career path guarantees specific outcomes.",
    },
]


def _owned(db: Session, model, item_id: str, user_id: str):
    item = db.get(model, item_id)
    if item is None or item.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resource not found")
    return item


def _profile_out(p: CareerProfile) -> CareerProfileOut:
    return CareerProfileOut(
        interests=list(p.interests_json or []),
        preferred_subjects=list(p.preferred_subjects_json or []),
        skills_have=list(p.skills_have_json or []),
        skills_want=list(p.skills_want_json or []),
        learning_style=p.learning_style,
        short_term_goal=p.short_term_goal,
        long_term_interests=p.long_term_interests,
        education_level=p.education_level,
        preferred_industries=list(p.preferred_industries_json or []),
    )


def _skill_out(us: UserSkill) -> CareerSkillOut:
    return CareerSkillOut(
        id=us.id,
        name=us.name,
        category=us.category,
        proficiency_level=us.proficiency_level,
        proficiency=us.proficiency,
        wants_to_learn=us.wants_to_learn,
        is_gap=us.is_gap,
        linked_subject_id=us.linked_subject_id,
    )


def _goal_out(g: CareerGoal) -> CareerGoalOutV2:
    return CareerGoalOutV2(
        id=g.id,
        title=g.title,
        description=g.description,
        career_identifier=g.career_identifier,
        motivation=g.motivation,
        target_timeline=g.target_timeline,
        target_date=g.target_date,
        status=g.status,
        progress=g.progress,
        linked_subject_ids=list(g.linked_subject_ids_json or []),
        created_at=g.created_at,
        updated_at=g.updated_at,
    )


def _milestone_out(m: RoadmapMilestone) -> MilestoneOut:
    return MilestoneOut(
        id=m.id,
        roadmap_id=m.roadmap_id,
        title=m.title,
        description=m.description,
        sequence_number=m.sequence_number,
        status=m.status,
        target_date=m.target_date,
        completed_at=m.completed_at,
    )


def _roadmap_out(db: Session, r: LearningRoadmap, created_count: int = 0) -> RoadmapOut:
    ms = db.scalars(
        select(RoadmapMilestone)
        .where(RoadmapMilestone.roadmap_id == r.id)
        .order_by(RoadmapMilestone.sequence_number)
    ).all()
    return RoadmapOut(
        id=r.id,
        career_goal_id=r.career_goal_id,
        title=r.title,
        description=r.description,
        starting_level=r.starting_level,
        status=r.status,
        stages=[RoadmapStageItem(**s) for s in (r.stages_json or [])],
        linked_resource_ids=list(r.linked_resource_ids_json or []),
        generated_by=r.generated_by,
        approved_at=r.approved_at,
        milestones=[_milestone_out(m) for m in ms],
        created_milestone_count=created_count,
    )


def _recalculate_goal_progress_from_roadmap(db: Session, roadmap: LearningRoadmap) -> None:
    if not roadmap.career_goal_id:
        return
    goal = db.get(CareerGoal, roadmap.career_goal_id)
    if goal is None:
        return
    ms = db.scalars(select(RoadmapMilestone).where(RoadmapMilestone.roadmap_id == roadmap.id)).all()
    if ms:
        done = sum(1 for m in ms if m.status == "completed")
        goal.progress = round((done / len(ms)) * 100)


# ── Career Profile ───────────────────────────────────────────────────────────


@router.get("/profile", response_model=CareerProfileOut)
def get_career_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    prof = db.scalar(select(CareerProfile).where(CareerProfile.user_id == current_user.id))
    if prof is None:
        prof = CareerProfile(user_id=current_user.id)
        db.add(prof)
        db.commit()
        db.refresh(prof)
    return _profile_out(prof)


@router.patch("/profile", response_model=CareerProfileOut)
def update_career_profile(
    payload: CareerProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    prof = db.scalar(select(CareerProfile).where(CareerProfile.user_id == current_user.id))
    if prof is None:
        prof = CareerProfile(user_id=current_user.id)
        db.add(prof)
    data = payload.model_dump(exclude_none=True)
    field_map = {
        "interests": "interests_json",
        "preferred_subjects": "preferred_subjects_json",
        "skills_have": "skills_have_json",
        "skills_want": "skills_want_json",
        "preferred_industries": "preferred_industries_json",
    }
    for k, v in data.items():
        setattr(prof, field_map.get(k, k), v)
    db.commit()
    db.refresh(prof)
    return _profile_out(prof)


# ── Career Explorer Catalog ──────────────────────────────────────────────────


@router.get("/catalog")
def list_career_catalog(category: str | None = Query(default=None)):
    if category:
        return [c for c in CAREER_CATALOG if c["category"].lower() == category.lower()]
    return CAREER_CATALOG


@router.get("/catalog/{career_id}")
def get_career_catalog_item(career_id: str):
    for c in CAREER_CATALOG:
        if c["id"] == career_id:
            return c
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Career not found")


# ── Skills Inventory ─────────────────────────────────────────────────────────


@router.get("/skills", response_model=list[CareerSkillOut])
def list_skills(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(UserSkill).where(UserSkill.user_id == current_user.id)).all()
    return [_skill_out(s) for s in rows]


@router.post("/skills", response_model=CareerSkillOut, status_code=status.HTTP_201_CREATED)
def create_skill(
    payload: CareerSkillCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.linked_subject_id:
        _owned(db, Subject, payload.linked_subject_id, current_user.id)

    skill_cat = db.scalar(select(Skill).where(Skill.name == payload.name.strip()))
    if skill_cat is None:
        skill_cat = Skill(name=payload.name.strip(), domain=payload.category)
        db.add(skill_cat)
        db.flush()

    existing = db.scalar(
        select(UserSkill).where(UserSkill.user_id == current_user.id, UserSkill.skill_id == skill_cat.id)
    )
    if existing is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Skill already in your inventory")

    pct = PROFICIENCY_PCT[payload.proficiency_level]
    us = UserSkill(
        user_id=current_user.id,
        skill_id=skill_cat.id,
        name=skill_cat.name,
        category=payload.category,
        proficiency=pct,
        proficiency_level=payload.proficiency_level,
        wants_to_learn=payload.wants_to_learn,
        is_gap=pct < 50,
        linked_subject_id=payload.linked_subject_id,
    )
    db.add(us)
    db.commit()
    db.refresh(us)
    return _skill_out(us)


@router.patch("/skills/{skill_id}", response_model=CareerSkillOut)
def update_skill(
    skill_id: str,
    payload: CareerSkillUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    us = _owned(db, UserSkill, skill_id, current_user.id)
    if payload.linked_subject_id is not None:
        _owned(db, Subject, payload.linked_subject_id, current_user.id)
    for k, v in payload.model_dump(exclude_none=True).items():
        setattr(us, k, v)
    if payload.proficiency_level is not None:
        us.proficiency = PROFICIENCY_PCT[payload.proficiency_level]
        us.is_gap = us.proficiency < 50
    db.commit()
    db.refresh(us)
    return _skill_out(us)


@router.delete("/skills/{skill_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_skill(
    skill_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    us = _owned(db, UserSkill, skill_id, current_user.id)
    db.delete(us)
    db.commit()


# ── Career Goals ─────────────────────────────────────────────────────────────


@router.get("/goals", response_model=list[CareerGoalOutV2])
def list_career_goals(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(CareerGoal).where(CareerGoal.user_id == current_user.id).order_by(CareerGoal.created_at.desc())
    ).all()
    return [_goal_out(g) for g in rows]


@router.post("/goals", response_model=CareerGoalOutV2, status_code=status.HTTP_201_CREATED)
def create_career_goal(
    payload: CareerGoalCreateV2,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    for sid in payload.linked_subject_ids:
        _owned(db, Subject, sid, current_user.id)
    data = payload.model_dump()
    linked_subjects = data.pop("linked_subject_ids", [])
    cg = CareerGoal(user_id=current_user.id, linked_subject_ids_json=linked_subjects, **data)
    db.add(cg)
    db.commit()
    db.refresh(cg)
    return _goal_out(cg)


@router.get("/goals/{goal_id}", response_model=CareerGoalOutV2)
def get_career_goal(
    goal_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return _goal_out(_owned(db, CareerGoal, goal_id, current_user.id))


@router.patch("/goals/{goal_id}", response_model=CareerGoalOutV2)
def update_career_goal(
    goal_id: str,
    payload: CareerGoalUpdateV2,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cg = _owned(db, CareerGoal, goal_id, current_user.id)
    data = payload.model_dump(exclude_none=True)
    if "linked_subject_ids" in data:
        for sid in data["linked_subject_ids"]:
            _owned(db, Subject, sid, current_user.id)
        cg.linked_subject_ids_json = data.pop("linked_subject_ids")
    for k, v in data.items():
        setattr(cg, k, v)
    db.commit()
    db.refresh(cg)
    return _goal_out(cg)


@router.delete("/goals/{goal_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_career_goal(
    goal_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cg = _owned(db, CareerGoal, goal_id, current_user.id)
    db.delete(cg)
    db.commit()


# ── AI Career Guidance & Comparison ──────────────────────────────────────────


def _approved_memory_context(db: Session, user: User) -> str:
    try:
        if user.preferences and user.preferences.memory_enabled:
            mems = db.scalars(
                select(Memory)
                .where(Memory.user_id == user.id, Memory.enabled.is_(True), Memory.status == "approved")
                .limit(5)
            ).all()
            return "; ".join(m.content for m in mems)
    except Exception:
        pass
    return ""


@router.post("/guidance")
async def career_guidance(
    payload: CareerGuidanceRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    lang = current_user.preferences.preferred_language if current_user.preferences else "EN"
    mem_ctx = _approved_memory_context(db, current_user)
    prompt = (
        f"Career exploration question: {payload.question}. Interests: {', '.join(payload.interests) or 'general'}. "
        "Present multiple possible paths, explain assumptions, avoid outcome/salary guarantees, and distinguish facts from suggestions."
    )
    provider = get_ai_provider()
    try:
        ai_res = await provider.generate(prompt, mem_ctx, lang)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI Career Guidance is temporarily unavailable. Please retry.",
        ) from exc

    return {
        "guidance": ai_res.content,
        "suggested_careers": [c["title"] for c in CAREER_CATALOG[:3]],
        "assumptions": "Based strictly on your stated interests and approved memories; verify formal academic prerequisites with official institutions.",
        "is_mock": ai_res.is_mock,
        "is_ai_generated": True,
    }


@router.post("/compare")
def compare_careers(payload: CareerCompareRequest, current_user: User = Depends(get_current_user)):
    items = [c for c in CAREER_CATALOG if c["id"] in payload.career_ids]
    if len(items) < 2:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Select at least 2 valid catalog careers")
    return {
        "compared": items,
        "disclaimer": "Educational comparison only; career paths are flexible and can change over time.",
    }


# ── Learning Roadmaps (Preview & Idempotent Approval) & Milestones ───────────


@router.get("/roadmaps", response_model=list[RoadmapOut])
def list_roadmaps(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(LearningRoadmap).where(LearningRoadmap.user_id == current_user.id).order_by(LearningRoadmap.created_at.desc())
    ).all()
    return [_roadmap_out(db, r) for r in rows]


@router.post("/roadmaps/generate", response_model=RoadmapOut, status_code=status.HTTP_201_CREATED)
def generate_roadmap(
    payload: RoadmapGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.career_goal_id:
        _owned(db, CareerGoal, payload.career_goal_id, current_user.id)
    for rid in payload.linked_resource_ids:
        _owned(db, StudyResource, rid, current_user.id)

    career = next((c for c in CAREER_CATALOG if c["id"] == payload.career_id), CAREER_CATALOG[0])
    stages = [
        RoadmapStageItem(stage_number=1, title="Explore the Career & Core Role", suggested_effort="Suggestion: 1 week", activities=career["responsibilities"][:2]),
        RoadmapStageItem(stage_number=2, title="Build Foundational Academic Concepts", suggested_effort="Suggestion: 2–3 weeks", activities=[f"Review subject: {s}" for s in career["relevant_subjects"][:2]]),
        RoadmapStageItem(stage_number=3, title="Develop Practical Skills", suggested_effort="Suggestion: 3–4 weeks", activities=[f"Practice skill: {sk}" for sk in career["useful_skills"][:3]]),
        RoadmapStageItem(stage_number=4, title="Complete a Beginner Portfolio Project", suggested_effort="Suggestion: 2–3 weeks", activities=career["beginner_opportunities"]),
        RoadmapStageItem(stage_number=5, title="Review Progress & Next Direction", suggested_effort="Suggestion: 1 week", activities=["Self-assess skills and adjust goals as needed"]),
    ]

    roadmap = LearningRoadmap(
        user_id=current_user.id,
        career_goal_id=payload.career_goal_id,
        step_order=1,
        title=f"{career['title']} Learning Roadmap",
        description=f"Personalized {payload.starting_level}-level roadmap preview. Durations are flexible suggestions.",
        starting_level=payload.starting_level,
        status="pending_approval",
        stages_json=[s.model_dump() for s in stages],
        linked_resource_ids_json=payload.linked_resource_ids,
        generated_by="ai",
    )
    db.add(roadmap)
    db.commit()
    db.refresh(roadmap)
    return _roadmap_out(db, roadmap)


@router.get("/roadmaps/{roadmap_id}", response_model=RoadmapOut)
def get_roadmap(
    roadmap_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return _roadmap_out(db, _owned(db, LearningRoadmap, roadmap_id, current_user.id))


@router.patch("/roadmaps/{roadmap_id}", response_model=RoadmapOut)
def update_roadmap(
    roadmap_id: str,
    payload: RoadmapUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rm = _owned(db, LearningRoadmap, roadmap_id, current_user.id)
    if payload.title is not None:
        rm.title = payload.title
    if payload.description is not None:
        rm.description = payload.description
    if payload.status is not None:
        rm.status = payload.status
    if payload.stages is not None:
        rm.stages_json = [s.model_dump() for s in payload.stages]
    db.commit()
    db.refresh(rm)
    return _roadmap_out(db, rm)


@router.post("/roadmaps/{roadmap_id}/approve", response_model=RoadmapOut)
def approve_roadmap(
    roadmap_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rm = _owned(db, LearningRoadmap, roadmap_id, current_user.id)
    if rm.status == "rejected":
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Rejected roadmap cannot be approved")
    # Idempotent: repeated approvals do not duplicate milestones
    if rm.status in ("approved", "in_progress", "completed"):
        return _roadmap_out(db, rm, created_count=0)

    created = 0
    for st in rm.stages_json or []:
        ms = RoadmapMilestone(
            user_id=current_user.id,
            roadmap_id=rm.id,
            title=str(st.get("title", "Stage"))[:200],
            description="; ".join(st.get("activities", [])),
            sequence_number=int(st.get("stage_number", created + 1)),
            status="not_started",
        )
        db.add(ms)
        created += 1

    rm.status = "approved"
    rm.approved_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(rm)
    return _roadmap_out(db, rm, created_count=created)


@router.delete("/roadmaps/{roadmap_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_roadmap(
    roadmap_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rm = _owned(db, LearningRoadmap, roadmap_id, current_user.id)
    db.delete(rm)
    db.commit()


@router.post("/roadmaps/{roadmap_id}/milestones", response_model=MilestoneOut, status_code=status.HTTP_201_CREATED)
def create_milestone(
    roadmap_id: str,
    payload: MilestoneCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rm = _owned(db, LearningRoadmap, roadmap_id, current_user.id)
    ms = RoadmapMilestone(user_id=current_user.id, roadmap_id=rm.id, **payload.model_dump())
    db.add(ms)
    db.flush()
    _recalculate_goal_progress_from_roadmap(db, rm)
    db.commit()
    db.refresh(ms)
    return _milestone_out(ms)


@router.patch("/milestones/{milestone_id}", response_model=MilestoneOut)
def update_milestone(
    milestone_id: str,
    payload: MilestoneUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ms = _owned(db, RoadmapMilestone, milestone_id, current_user.id)
    for k, v in payload.model_dump(exclude_none=True).items():
        setattr(ms, k, v)
    if payload.status == "completed":
        ms.completed_at = datetime.now(timezone.utc)
    elif payload.status is not None:
        ms.completed_at = None
    db.flush()
    rm = db.get(LearningRoadmap, ms.roadmap_id)
    if rm is not None:
        _recalculate_goal_progress_from_roadmap(db, rm)
    db.commit()
    db.refresh(ms)
    return _milestone_out(ms)


@router.delete("/milestones/{milestone_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_milestone(
    milestone_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ms = _owned(db, RoadmapMilestone, milestone_id, current_user.id)
    rm = db.get(LearningRoadmap, ms.roadmap_id)
    db.delete(ms)
    db.flush()
    if rm is not None:
        _recalculate_goal_progress_from_roadmap(db, rm)
    db.commit()
